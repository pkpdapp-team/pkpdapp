#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
import pkpdapp.tests  # noqa: F401
import datetime
from types import SimpleNamespace
from unittest import mock

from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase, override_settings

from pkpdapp.models import (
    Document,
    ChatbotUsage,
    CombinedModel,
    Compound,
    Conversation,
    Message,
    PharmacodynamicModel,
    Project,
)
from pkpdapp.utils import chatbot, chatbot_summary, chatbot_title
from pkpdapp.utils.chatbot_context import ChatContext
from pkpdapp.utils.chatbot_usage import ModelPricing
from pkpdapp.utils.chatbot_title import set_title_if_default
from pkpdapp.utils.chatbot_summary import (
    MAX_SUMMARY_INPUT_CHARS,
    summarize_conversation,
)


def event(type, **kwargs):
    """Build a fake Responses API stream event."""
    # a bare object with only these attributes, e.g. .type and .delta
    return SimpleNamespace(type=type, **kwargs)


def completed_event(usage=None):
    return event(
        "response.completed",
        response=SimpleNamespace(status="completed", usage=usage),
    )


def usage(input_tokens, output_tokens, cached_tokens=0):
    return SimpleNamespace(
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        input_tokens_details=SimpleNamespace(cached_tokens=cached_tokens),
    )


PRICING = ModelPricing(input=1e-6, output=4e-6, cached_input=0.5e-6)


class ChatbotUtilsTestCase(TestCase):
    def setUp(self):
        self.compound = Compound.objects.create(name="demo")
        self.project = Project.objects.create(
            name="demo project", compound=self.compound
        )
        self.user = User.objects.create_user(username="testuser", password="12345")
        self.conversation = Conversation.objects.create(
            user=self.user, project=self.project, title="demo chat"
        )
        # get_client caches a singleton, reset it so a leaked real client
        # from a previous test cannot bleed into this one.
        chatbot._client = None
        pricing_patch = mock.patch.object(
            chatbot, "get_model_pricing", return_value=PRICING
        )
        self.get_model_pricing = pricing_patch.start()
        self.addCleanup(pricing_patch.stop)
        # titles and summaries look up the small model's price
        for module in (chatbot_title, chatbot_summary):
            small_pricing_patch = mock.patch.object(
                module, "get_model_pricing", return_value=PRICING
            )
            small_pricing_patch.start()
            self.addCleanup(small_pricing_patch.stop)

    def test_stream_filters_tool_call_messages_from_api_input(self):
        Message.objects.create(
            conversation=self.conversation, role="user", content="hello"
        )
        Message.objects.create(
            conversation=self.conversation, role="assistant", content="hi"
        )
        Message.objects.create(
            conversation=self.conversation, role="tool_call", content="ignored"
        )

        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [completed_event()]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(chatbot.stream_chat_response(self.conversation, "new question"))

        input_items = fake_client.responses.create.call_args.kwargs["input"]
        # tool_call role is excluded; new message is appended last
        self.assertEqual(
            input_items,
            [
                {"role": "user", "content": "hello"},
                {"role": "assistant", "content": "hi"},
                {"role": "user", "content": "new question"},
            ],
        )

    def test_stream_saves_message_kind(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [completed_event()]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(
                chatbot.stream_chat_response(
                    self.conversation, "fit results", kind="quick_fit"
                )
            )

        message = self.conversation.messages.get(role="user")
        self.assertEqual(message.metadata, {"kind": "quick_fit"})

    def test_stream_truncates_input_to_40_message_window(self):
        for i in range(45):
            Message.objects.create(
                conversation=self.conversation, role="user", content=str(i)
            )

        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [completed_event()]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(chatbot.stream_chat_response(self.conversation, "new"))

        # 45 existing + "new" = 46 total; window of 40 drops the oldest 6.
        input_items = fake_client.responses.create.call_args.kwargs["input"]
        self.assertEqual(len(input_items), 40)
        self.assertEqual(input_items[0]["content"], "6")
        self.assertEqual(input_items[-1]["content"], "new")

    def test_stream_forwards_text_deltas_and_emits_error_on_stream_error(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Hel"),
            event("response.output_text.delta", delta="lo"),
            event("error", message="boom"),
        ]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            chunks = list(chatbot.stream_chat_response(self.conversation, "question"))

        output = "".join(chunks)
        self.assertIn('"delta": "Hel"', output)
        self.assertIn('"delta": "lo"', output)
        self.assertIn('"type": "error"', output)
        self.assertIn('"errorText"', output)

    def test_stream_chat_response_persists_messages_on_success(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Answer"),
            event(
                "response.completed",
                response=SimpleNamespace(status="completed"),
            ),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            chunks = list(chatbot.stream_chat_response(self.conversation, "question"))

        # The user turn and the assistant reply are both persisted.
        self.assertEqual(
            list(
                self.conversation.messages.order_by("id").values_list(
                    "role", "content"
                )
            ),
            [("user", "question"), ("assistant", "Answer")],
        )
        self.assertIn("data: [DONE]\n\n", chunks)

    def test_stream_chat_response_does_not_persist_partial_on_error(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="partial"),
            event("error", message="boom"),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(chatbot.stream_chat_response(self.conversation, "question"))

        # User message is saved, but no assistant message for a failed stream.
        self.assertEqual(self.conversation.messages.filter(role="user").count(), 1)
        self.assertEqual(
            self.conversation.messages.filter(role="assistant").count(), 0
        )

    def test_stream_completes_normally_when_save_assistant_message_raises(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Answer"),
            completed_event(),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            with mock.patch.object(
                self.conversation,
                "save_assistant_message",
                side_effect=Exception("db error"),
            ):
                chunks = list(
                    chatbot.stream_chat_response(self.conversation, "question")
                )

        # [DONE] was already yielded before save_assistant_message is called,
        # so the client sees a complete stream regardless.
        self.assertIn("data: [DONE]\n\n", chunks)
        self.assertEqual(self.conversation.messages.filter(role="assistant").count(), 0)

    def context_block(self, context):
        """Run one turn and return the user-context section of the system
        prompt.

        Assertions in the tests below target the values that reach the model,
        not the surrounding labels or layout, so the prompt wording can be
        tuned without breaking them.
        """
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [completed_event()]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(
                chatbot.stream_chat_response(
                    self.conversation, "question", context=context
                )
            )

        prompt = fake_client.responses.create.call_args.kwargs["instructions"]
        # The marker itself is contractual: SYSTEM_PROMPT tells the model the
        # context lives under it. SYSTEM_PROMPT also *mentions* the marker in
        # its prose, so split on the last occurrence to get the real section.
        self.assertIn("[CURRENT USER CONTEXT]", prompt)
        return prompt.rsplit("[CURRENT USER CONTEXT]", 1)[1]

    def test_system_prompt_includes_the_chat_context(self):
        context = ChatContext.from_project(
            self.project,
            can_edit=True,
            current_page="Trial Design",
            current_sub_page="Dosing",
        )

        block = self.context_block(context)

        self.assertIn('"current_page":"Trial Design"', block)
        self.assertIn('"name":"demo project"', block)

    def summarized_chat(self, user, summary):
        conversation = Conversation.objects.create(user=user, project=self.project)
        conversation.add_user_message("hello")
        conversation.summary = summary
        conversation.save(update_fields=["summary"])
        return conversation

    def test_system_prompt_includes_only_my_other_summaries(self):
        other_user = User.objects.create_user(username="other", password="12345")
        self.summarized_chat(self.user, "- my earlier chat")
        self.summarized_chat(other_user, "- their chat")
        self.conversation.summary = "- this chat"
        self.conversation.save(update_fields=["summary"])

        prompt = chatbot._build_system_prompt(conversation=self.conversation)

        self.assertIn("- my earlier chat", prompt)
        self.assertNotIn("- their chat", prompt)
        self.assertNotIn("- this chat", prompt)

    def test_system_prompt_mentions_document_search_only_when_configured(self):
        with override_settings(QDRANT_URL=None, CHATBOT_EMBEDDING_MODEL=""):
            self.assertNotIn("[DOCUMENT SEARCH]", chatbot._build_system_prompt())
        with override_settings(
            QDRANT_URL="http://qdrant:6333", CHATBOT_EMBEDDING_MODEL="embeddings"
        ):
            self.assertIn("[DOCUMENT SEARCH]", chatbot._build_system_prompt())

    def test_system_prompt_lists_the_fitting_options(self):
        from pkpdapp.models.myokit_model_mixin import MyokitModelMixin

        prompt = chatbot._build_system_prompt()

        self.assertIn("[FITTING OPTIONS]", prompt)
        # the three optimisers the UI offers, all valid backend methods
        for key in ["pso", "cmaes", "nelder-mead"]:
            self.assertIn(f"- {key}:", prompt)
            self.assertIn(key, MyokitModelMixin._OPTIMISE_METHODS)
        for key in ["additive", "multiplicative", "combined"]:
            self.assertIn(f"- {key}", prompt)

    def test_system_prompt_includes_the_app_layout(self):
        prompt = chatbot._build_system_prompt()

        self.assertIn("[APP LAYOUT]", prompt)
        self.assertIn('"name":"Trial Design"', prompt)

    def test_current_model_definition_tool_describes_the_users_model(self):
        # The assembled .mmt is fetched through this tool instead of being
        # shipped in every system prompt, so the tool also has to cover the
        # cases the prompt used to handle by just omitting the block.
        unconfigured = chatbot._execute_tool(
            "get_current_model_definition", {}, conversation=self.conversation
        )
        self.assertIn("No model has been configured", unconfigured)

        CombinedModel.objects.create(name="combined", project=self.project)
        with mock.patch.object(
            CombinedModel, "get_mmt", return_value="[[model]]\nCL = 1\n"
        ):
            result = chatbot._execute_tool(
                "get_current_model_definition",
                {},
                conversation=self.conversation,
            )
        self.assertIn("combined", result)
        self.assertIn("CL = 1", result)
        # The .mmt carries library placeholders, so the result has to point
        # back at the context block for the user's real values.
        self.assertIn("[CURRENT USER CONTEXT]", result)

        projectless = chatbot._execute_tool(
            "get_current_model_definition",
            {},
            conversation=Conversation.objects.create(user=self.user),
        )
        self.assertIn("No project", projectless)

    def test_stream_runs_a_tool_call_and_feeds_the_result_back(self):
        library_model = PharmacodynamicModel.objects.filter(
            is_library_model=True
        ).first()

        fake_client = mock.Mock()
        fake_client.responses.create.side_effect = [
            [
                event(
                    "response.output_item.added",
                    output_index=0,
                    item=SimpleNamespace(
                        type="function_call",
                        call_id="call-1",
                        name="get_library_model_definition",
                    ),
                ),
                event(
                    "response.function_call_arguments.delta",
                    output_index=0,
                    delta='{"model_name":',
                ),
                event(
                    "response.function_call_arguments.done",
                    output_index=0,
                    arguments=f'{{"model_name": "{library_model.name}"}}',
                ),
                completed_event(usage(100, 10)),
            ],
            [
                event("response.output_text.delta", delta="Answer"),
                completed_event(usage(300, 20)),
            ],
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            chunks = list(chatbot.stream_chat_response(self.conversation, "question"))

        # The second round is where the tool result reaches the model.
        second_input = fake_client.responses.create.call_args_list[1].kwargs["input"]
        tool_output = second_input[-1]
        self.assertEqual(tool_output["type"], "function_call_output")
        self.assertEqual(tool_output["call_id"], "call-1")
        self.assertIn(library_model.name, tool_output["output"])
        self.assertIn('"delta": "Answer"', "".join(chunks))

        # Both rounds are billed.
        recorded = ChatbotUsage.objects.get(user=self.user)
        self.assertEqual(recorded.requests, 2)
        self.assertEqual(recorded.input_tokens, 400)
        self.assertEqual(recorded.output_tokens, 30)

    def test_search_tool_formats_hits_with_source_and_pages(self):
        hit = {
            "filename": "a.pdf",
            "pages": [3, 4],
            "headings": ["Theory"],
            "raw_text": "TMDD binding",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool("search_documents", {"query": "TMDD"})
        self.assertIn("a.pdf", result)
        self.assertIn("3–4", result)
        self.assertIn("Theory", result)
        self.assertIn("TMDD binding", result)

    def test_search_tool_result_starts_with_the_relevance_reminder(self):
        hit = {
            "filename": "a.pdf",
            "pages": [3],
            "headings": ["Theory"],
            "raw_text": "TMDD binding",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool("search_documents", {"query": "TMDD"})
        self.assertTrue(result.startswith(chatbot._SEARCH_RESULT_REMINDER))

    def test_search_tool_without_hits_has_no_reminder(self):
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[]),
        ):
            result = chatbot._execute_tool("search_documents", {"query": "TMDD"})
        self.assertEqual(result, "No matching passages found.")

    def test_search_tool_formats_hits_without_pages_or_headings(self):
        hit = {
            "filename": "a.pdf",
            "pages": [],
            "headings": [],
            "raw_text": "TMDD binding",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool(
                name="search_documents", arguments={"query": "TMDD"}
            )
        self.assertIn("a.pdf", result)
        self.assertIn("TMDD binding", result)

    def test_search_tool_links_the_cited_document(self):
        document = Document.objects.create(filename="a.pdf", file="documents/a.pdf")
        hit = {
            "filename": "a.pdf",
            "pages": [3, 4],
            "headings": [],
            "raw_text": "TMDD binding",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool(
                name="search_documents", arguments={"query": "TMDD"}
            )
        self.assertIn(
            f"[a.pdf, pp. 3–4](/api/documents/{document.id}/download/#page=3)", result
        )

    def test_search_tool_links_a_web_page_to_its_own_address(self):
        Document.objects.create(
            filename="docs.example.com/guide",
            file="documents/guide.html",
            source_url="https://docs.example.com/guide",
            updated_at=datetime.datetime(2026, 12, 3, tzinfo=datetime.timezone.utc),
        )
        hit = {
            "filename": "docs.example.com/guide",
            "pages": [],
            "headings": ["Binding"],
            "raw_text": "TMDD binding",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool(
                name="search_documents", arguments={"query": "TMDD"}
            )
        self.assertIn(
            "[docs.example.com/guide](https://docs.example.com/guide) "
            "(fetched 3 Dec 2026) (Binding)",
            result,
        )

    def test_search_tool_searches_the_conversations_project(self):
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[]) as search,
        ):
            chatbot._execute_tool(
                name="search_documents",
                arguments={"query": "TMDD"},
                conversation=self.conversation,
            )
        self.assertEqual(search.call_args.kwargs["project_id"], self.project.id)

    def test_search_tool_links_a_project_document_by_its_id(self):
        # a shared document of the same name must not get the link
        Document.objects.create(filename="mine.pdf", file="documents/shared.pdf")
        mine = Document.objects.create(
            filename="mine.pdf", file="documents/mine.pdf", project=self.project
        )
        hit = {
            "filename": "mine.pdf",
            "document_id": mine.id,
            "project": True,
            "pages": [2],
            "headings": [],
            "raw_text": "my own data",
            "score": 0.6,
        }
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[hit]),
        ):
            result = chatbot._execute_tool(
                name="search_documents",
                arguments={"query": "data"},
                conversation=self.conversation,
            )
        self.assertIn(
            f"uploaded document [mine.pdf, p. 2](/api/documents/{mine.id}"
            "/download/#page=2)",
            result,
        )

    def test_search_tool_reports_a_hit_it_cannot_format(self):
        with (
            mock.patch.object(chatbot, "get_client"),
            mock.patch.object(chatbot, "search", return_value=[{}]),
            mock.patch.object(chatbot, "_format_hit", side_effect=KeyError("pages")),
        ):
            result = chatbot._execute_tool(
                name="search_documents", arguments={"query": "TMDD"}
            )
        self.assertEqual(result, "Error searching the documents.")

    def test_search_tool_is_offered_only_when_configured(self):
        def offered_tools():
            fake_client = mock.Mock()
            fake_client.responses.create.return_value = [completed_event()]
            with mock.patch.object(chatbot, "get_client", return_value=fake_client):
                list(chatbot.stream_chat_response(self.conversation, "question"))
            chat_call = fake_client.responses.create.call_args_list[0]
            return [tool["name"] for tool in chat_call.kwargs["tools"]]

        with override_settings(QDRANT_URL=None, CHATBOT_EMBEDDING_MODEL=""):
            self.assertNotIn("search_documents", offered_tools())
        with override_settings(
            QDRANT_URL="http://qdrant:6333", CHATBOT_EMBEDDING_MODEL="embeddings"
        ):
            self.assertIn("search_documents", offered_tools())

    def test_stream_records_usage_and_cost(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Hi"),
            completed_event(usage(1000, 500, cached_tokens=200)),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(chatbot.stream_chat_response(self.conversation, "hello"))

        recorded = ChatbotUsage.objects.get(user=self.user)
        self.assertEqual(recorded.month, ChatbotUsage.current_month())
        self.assertEqual(recorded.requests, 1)
        self.assertEqual(recorded.input_tokens, 1000)
        self.assertEqual(recorded.output_tokens, 500)
        # 800 uncached input + 200 cached input + 500 output
        expected = 800 * 1e-6 + 200 * 0.5e-6 + 500 * 4e-6
        self.assertAlmostEqual(float(recorded.cost), expected, places=6)

    def test_stream_records_tokens_without_cost_when_pricing_unknown(self):
        self.get_model_pricing.return_value = None
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Hi"),
            completed_event(usage(1000, 500)),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            chunks = "".join(
                chatbot.stream_chat_response(self.conversation, "hello")
            )

        self.assertIn('"type": "finish"', chunks)
        recorded = ChatbotUsage.objects.get(user=self.user)
        self.assertEqual(recorded.input_tokens, 1000)
        self.assertEqual(recorded.cost, 0)

    def test_stream_completes_when_recording_usage_fails(self):
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = [
            event("response.output_text.delta", delta="Hi"),
            completed_event(usage(1000, 500)),
        ]

        with (
            mock.patch.object(chatbot, "get_client", return_value=fake_client),
            mock.patch.object(
                chatbot, "record_usage", side_effect=RuntimeError("boom")
            ),
        ):
            chunks = "".join(
                chatbot.stream_chat_response(self.conversation, "hello")
            )

        self.assertIn('"type": "finish"', chunks)
        self.assertNotIn('"type": "error"', chunks)

    def test_first_reply_gives_the_conversation_a_clean_title(self):
        conversation = Conversation.objects.create(
            user=self.user, project=self.project
        )
        fake_client = mock.Mock()
        # side_effect makes each create() call return the next item in this list
        fake_client.responses.create.side_effect = [
            # chat call: a list of stream events
            [event("response.output_text.delta", delta="Answer"), completed_event()],
            # title call: a response with only .output_text
            SimpleNamespace(output_text='**Title: "PK Model Setup."**'),
        ]

        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            # list() runs the generator to the end
            list(chatbot.stream_chat_response(conversation, "question"))

        # reload to check the title was saved
        conversation.refresh_from_db()
        self.assertEqual(conversation.title, "PK Model Setup")
        # the title call got the first exchange as a transcript
        title_input = fake_client.responses.create.call_args.kwargs["input"]
        self.assertIn("USER: question\n\nASSISTANT: Answer", title_input[0]["content"])

    def test_reply_summarises_my_newest_other_chat_needing_a_summary(self):
        mine = []
        for i in range(4):
            conversation = Conversation.objects.create(
                user=self.user, project=self.project
            )
            conversation.add_user_message(f"question {i}")
            mine.append(conversation)
        other_user = User.objects.create_user(username="other", password="12345")
        theirs = Conversation.objects.create(user=other_user, project=self.project)
        theirs.add_user_message("their question")
        current = Conversation.objects.create(user=self.user, project=self.project)

        fake_client = mock.Mock()
        fake_client.responses.create.side_effect = [
            SimpleNamespace(output_text="- a summary"),
            [event("response.output_text.delta", delta="Answer"), completed_event()],
            SimpleNamespace(output_text="A title"),
        ]
        with mock.patch.object(chatbot, "get_client", return_value=fake_client):
            list(chatbot.stream_chat_response(current, "question"))

        summarized = Conversation.objects.exclude(summary="")
        self.assertCountEqual(summarized, [mine[-1]])
        # the summary is already in this reply's prompt
        chat_call = fake_client.responses.create.call_args_list[1]
        self.assertIn("- a summary", chat_call.kwargs["instructions"])

    def test_summary_input_cuts_long_messages(self):
        self.conversation.add_user_message("x" * (MAX_SUMMARY_INPUT_CHARS + 100))
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = SimpleNamespace(
            output_text="- a summary"
        )

        summarize_conversation(self.conversation, fake_client)

        summary_input = fake_client.responses.create.call_args.kwargs["input"]
        transcript = summary_input[0]["content"]
        self.assertIn("x" * MAX_SUMMARY_INPUT_CHARS, transcript)
        self.assertNotIn("x" * (MAX_SUMMARY_INPUT_CHARS + 1), transcript)

    def test_summary_cost_counts_towards_the_monthly_spend(self):
        self.conversation.add_user_message("question")
        fake_client = mock.Mock()
        fake_client.responses.create.return_value = SimpleNamespace(
            output_text="- a summary", usage=usage(1000, 500)
        )
        summarize_conversation(self.conversation, fake_client)

        chatbot_summary.get_model_pricing.assert_called_once_with(
            settings.CHATBOT_SMALL_MODEL
        )
        spent = ChatbotUsage.spend_this_month(self.user)
        self.assertAlmostEqual(float(spent), 1000 * 1e-6 + 500 * 4e-6, places=6)

    def test_existing_title_is_kept(self):
        # the setUp conversation already has a title
        fake_client = mock.Mock()

        set_title_if_default(self.conversation, fake_client)

        fake_client.responses.create.assert_not_called()
        self.assertEqual(self.conversation.title, "demo chat")

    def test_failing_title_call_keeps_the_default_title(self):
        self.conversation.title = Conversation.DEFAULT_TITLE
        self.conversation.add_user_message("question")
        self.conversation.save_assistant_message(["Answer"])
        fake_client = mock.Mock()
        # create() raises
        fake_client.responses.create.side_effect = Exception("boom")

        # should not raise
        set_title_if_default(self.conversation, fake_client)

        self.assertEqual(self.conversation.title, Conversation.DEFAULT_TITLE)

    @override_settings(PORTKEY_API_KEY="", CHATBOT_MODEL="some-model")
    def test_check_chatbot_config_raises_without_api_key(self):
        with self.assertRaises(chatbot.ChatbotConfigError):
            chatbot.check_chatbot_config()

    @override_settings(PORTKEY_API_KEY="some-key", CHATBOT_MODEL="some-model")
    def test_check_chatbot_config_passes_with_api_key(self):
        # Should not raise.
        chatbot.check_chatbot_config()
