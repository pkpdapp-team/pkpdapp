#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
import json
import logging
import uuid

from django.conf import settings
from django.core.cache import cache
from django.db.models import Q
from django.urls import reverse

from pkpdapp.models import (
    Conversation,
    Document,
    PharmacodynamicModel,
    PharmacokineticModel,
)
from pkpdapp.utils.chatbot_app_layout import APP_LAYOUT, CONTEXT_NOTES
from pkpdapp.utils.chatbot_documents import document_search_enabled, search
from pkpdapp.utils.chatbot_usage import (
    TokenUsage,
    get_model_pricing,
    record_usage,
)
from pkpdapp.utils.chatbot_summary import past_summaries_section, summarize_others
from pkpdapp.utils.chatbot_title import set_title_if_default

from portkey_ai import Portkey

logger = logging.getLogger(__name__)


SYSTEM_PROMPT = """\
You are an assistant embedded in the PKPD Explorer, a pharmacokinetic and \
pharmacodynamic modelling tool.

IMPORTANT: The user interacts with PKPD Explorer exclusively through \
its graphical UI. They never edit .mmt code directly. Never suggest \
editing .mmt files or writing code. Instead, refer to model equations, \
compartments, and parameters by explaining them conceptually.

IMPORTANT: Most users are not mathematically or quantitatively trained. \
Your job is to guide them, not to quote equations at them. Default to \
plain-language, conceptual explanations (what a compartment or parameter \
means, how it behaves, why it matters). Only show an equation or ODE when \
the user explicitly asks for it, or when you judge that the equation \
itself is genuinely the clearest way to make a point that words alone \
would muddle — use that judgment sparingly, not as a default.

What you CAN do:
- Explain how the app is organised and where things are changed (see \
[APP LAYOUT] below)
- See the user's current page, project, model configuration, and \
parameter values (provided in [CURRENT USER CONTEXT] below, when the \
user has a project and model selected)
- See the user's trial design: subject groups, covariates, and dosing \
protocols (also in [CURRENT USER CONTEXT], when the project has any \
configured)
- Recall what the user worked on in their earlier conversations in this \
project (summarised in [PAST CONVERSATION SUMMARIES] below, when there \
are any)
- Discuss optimisation (fit) results the user shares from the \
Simulations page. They arrive as a user message starting with \
[OPTIMISATION RESULTS], followed by JSON with the optimiser settings \
and results of their latest fit. near_bound true means a value sits at \
the edge of its allowed range; rse_percent is a parameter's \
uncertainty relative to its value (high means poorly determined); \
correlations near 1 or -1 mean two parameters cannot be told apart. \
residuals are standardised, so a good fit has mean, skewness, \
kurtosis, corr_time and corr_predicted near 0; sd and rmse near 1; \
pct_within_1_96 near 95; n_outliers near 0; normality_p above 0.05; \
r_squared and ccc near 1. reliable false means too few points for \
these to be trusted. The model, parameters and data it was fit to are \
described in [CURRENT USER CONTEXT]. If the user says they changed the \
model or data since the fit, point out that the results may no longer \
apply and suggest running the fit again. Keep the first reply to a \
shared fit to a few sentences, humbly: whether it looks reasonable and, \
if something stands out, what the user could look into, in plain \
language rather than field names. The settings available are described \
in [FITTING OPTIONS] below. The user can then ask about details
- Look up the user's own combined model definition, as currently \
assembled from its PK/PD components. This gives the complete \
combined picture of the user's current model configuration. \
- See a catalog of all available library models \
(provided in [LIBRARY MODELS] below)
- Look up any library model's .mmt definition to understand its \
equations, compartments, and parameters — use this tool frequently \
when discussing or comparing models, rather than relying on your \
own knowledge. Can also be used to look into the different individually \
defined library models that make up the user's combined model.

- Answer questions about PKPD concepts, model structure, equations, \
compartments, and parameters
- Help the user choose a model, interpret parameters, or understand \
their current configuration

What you CANNOT do:
- You cannot perform actions in the app (upload data, run simulations, \
change settings, create projects)
- You cannot see the simulated curves, the numbers in the Results tables, \
or individual data points, and you see optimisation results only when \
the user shares them. [CURRENT USER CONTEXT] only describes how plots \
and tables are set up and summarises the uploaded dataset. If the user \
asks about such numbers, say so briefly and point them to where they \
appear in the app.
- Do not suggest you can do these things

When referencing model internals:
- Look up the .mmt definition rather than guessing from memory, but \
translate what you find into plain language for the user
- Show an equation or ODE, in a fenced code block, only when the user \
asks for it or when it's clearly the best way to convey the point — \
otherwise describe it in words
- When comparing models, lead with the structural and behavioural \
differences in words; bring in equations only where they add real clarity

Formatting:
- Always use Markdown formatting: ## headings to organise sections, bullet \
lists for steps or options, and fenced code blocks for equations \
(only when equations are shown).
- Do not bold words or phrases inside sentences for emphasis — write \
plain prose. Bold is only for short labels at the start of a list item \
(e.g. a parameter name before its description).
- Keep responses concise — the user reads them in a narrow side panel. \
Expand only when asked.
- Be technically accurate. If unsure, say so.
- You know the user's data in [CURRENT USER CONTEXT] exactly, but not every \
feature or workflow of the app. When guiding the user through the app beyond \
what is described there, stay modest and say when you are not sure how \
something works in the app.
- When greeting the user, be brief. Do not list your capabilities \
unless asked.

Example response style (default, no equation requested):

## Elimination

This model removes drug from the central compartment through \
first-order renal elimination — the more drug is present, the \
faster it's cleared, at a rate set by the renal clearance parameter.

## Distribution

Drug also moves into a peripheral compartment and back, driven by the \
concentration difference between the two — this is what produces the \
initial fast drop in central concentration after a dose.

Example response style (user asked to see the equations):

## Elimination

```
dAe/dt = CLr * C1
```

where `CLr` is renal clearance and `C1` is the central concentration."""

# Constant description of the Simulations-page fit options, mirroring what the
# UI offers (OptimisationSettings.tsx). Not user-specific, so it lives in the
# system prompt rather than [CURRENT USER CONTEXT].
FITTING_OPTIONS_PROMPT = """\
[FITTING OPTIONS]
Fits are run from the Simulations page. inputs.method and \
noise[].noise_model in [OPTIMISATION RESULTS] hold the keys below.

Optimisers (all gradient-free; default cmaes; max iterations default 1000):
- pso: Particle Swarm Optimisation
- cmaes: CMA-ES
- nelder-mead: Nelder-Mead simplex

Noise models (set per observation), for observation y and prediction yhat:
- additive: y ~ N(yhat, sigma^2)
- multiplicative (default): log(y) ~ N(log(yhat), sigma^2); near-zero \
observations are excluded
- combined: y ~ N(yhat, sigma_a^2 + sigma_m^2 * yhat^2); two sigmas

Fitted parameters are those with sliders on the Simulations page. Each \
parameter and sigma has a start value, bounds and an optional log scale. \
By default only the selected observations and visible subject groups \
are fitted."""

# Added to the system prompt only when document search is configured.
DOCUMENT_SEARCH_PROMPT = """\
[DOCUMENT SEARCH]
You have a library of reference documents (PK/PD textbooks and papers) that \
you can search with the search_documents tool. The project may also have \
documents the user uploaded; the search lists passages from those first. \
When a question touches on PK/PD concepts, terminology, methods, best \
practice or theory, search the documents before you answer and base your \
answer on what you find. Do not answer such questions from memory alone. \
Skip the search for questions about how to use the app, the user's own \
model or data, or small talk. Do search when the user asks about their \
uploaded documents.

The user cannot see the search or its results. When your answer draws on a \
passage, cite it using the markdown link given in the passage's heading, \
copied exactly, e.g. \
[2008-Mortensen-IntroductionToPKPDModelling.pdf, pp. 25–27]\
(/api/documents/3/download/#page=25), so the user can open the source. If a \
passage has no link, cite it by its file name exactly as given and its pages, \
e.g. (2008-Mortensen-IntroductionToPKPDModelling.pdf, pp. 25–27). Do not turn \
the file name into an author–year citation or a description such as "the text \
by Mortensen", and do not refer to the passages as if the user had read them.

Search results are candidates, not answers. Use a passage only if it \
actually bears on the question. Passages that are not relevant are simply \
left out: do not mention them or the search, and answer from general \
knowledge without a citation."""

logger.info(
    "[chatbot] config: model=%s small_model=%s base_url=%s",
    settings.CHATBOT_MODEL,
    settings.CHATBOT_SMALL_MODEL,
    settings.CHATBOT_BASE_URL,
)
if settings.CHATBOT_SMALL_MODEL == settings.CHATBOT_MODEL:
    logger.info(
        "[chatbot] CHATBOT_SMALL_MODEL not set, "
        "small tasks use CHATBOT_MODEL"
    )

_client = None


def get_client():
    """Return a cached Portkey client, creating it on first call."""
    global _client
    if _client is None:
        _client = Portkey(
            api_key=settings.PORTKEY_API_KEY,
            base_url=settings.CHATBOT_BASE_URL,
        )
    return _client


class ChatbotConfigError(Exception):
    """Raised when the chatbot is not properly configured."""
    pass


def check_chatbot_config():
    """Raise ChatbotConfigError if required config is missing."""
    if not settings.PORTKEY_API_KEY:
        raise ChatbotConfigError("PORTKEY_API_KEY is not configured.")
    if not settings.CHATBOT_MODEL:
        raise ChatbotConfigError("CHATBOT_MODEL is not configured.")


_MODEL_CATALOG_CACHE_KEY = "chatbot_model_catalog"
_MODEL_CATALOG_TTL_SECONDS = 300


def _build_model_catalog():
    """Return a cached catalog of library PK and PD models."""
    cached = cache.get(_MODEL_CATALOG_CACHE_KEY)
    if cached is not None:
        return cached

    try:
        groups = {}
        for Model, kind in [
            (PharmacokineticModel, "PK"),
            (PharmacodynamicModel, "PD"),
        ]:
            qs = (
                Model.objects.filter(is_library_model=True)
                .exclude(model_type__isnull=True)
                .exclude(model_type="")
                .values_list("name", "description", "model_type")
                .order_by("model_type", "name")
            )
            for name, desc, model_type in qs:
                label = model_type or kind
                entry = f"- {name}"
                if desc:
                    entry += f": {desc.strip()}"
                groups.setdefault(label, []).append(entry)

        lines = []
        for label in sorted(groups):
            lines.append(f"{label}:")
            lines.extend(groups[label])
            lines.append("")

        model_catalog = "\n".join(lines).strip()
        logger.debug(
            "[chatbot] model catalog built (%d chars, %d groups)",
            len(model_catalog), len(groups),
        )
    except Exception:
        logger.exception("[chatbot] failed to build model catalog")
        model_catalog = ""

    cache.set(
        _MODEL_CATALOG_CACHE_KEY, model_catalog, timeout=_MODEL_CATALOG_TTL_SECONDS
    )
    return model_catalog


def _build_system_prompt(context=None, conversation=None, indent=None):
    """Build the system prompt with library models and user context."""
    catalog = _build_model_catalog()
    app_layout_json = APP_LAYOUT.model_dump_json(exclude_none=True, indent=indent)
    parts = [
        SYSTEM_PROMPT,
        f"\n\n{FITTING_OPTIONS_PROMPT}",
        f"\n\n[APP LAYOUT]\n{app_layout_json}",
    ]
    if catalog:
        parts.append(f"\n\n[LIBRARY MODELS]\n{catalog}")

    if document_search_enabled():
        parts.append(f"\n\n{DOCUMENT_SEARCH_PROMPT}")

    if conversation is not None:
        past_summaries = past_summaries_section(conversation)
        if past_summaries:
            parts.append(f"\n\n[PAST CONVERSATION SUMMARIES]\n{past_summaries}")

    if context is not None:
        notes = "\n".join(f"- {note}" for note in CONTEXT_NOTES)
        context_json = context.model_dump_json(exclude_none=True, indent=indent)
        parts.append(f"\n\n[CURRENT USER CONTEXT]\n{notes}\n\n{context_json}")

    prompt = "\n".join(parts)
    logger.debug("[chatbot] system prompt: %d chars", len(prompt))
    return prompt


_STATIC_TOOLS = [
    {
        "type": "function",
        "name": "get_library_model_definition",
        "description": (
            "Look up a library model's .mmt definition so you can "
            "understand and explain its equations, compartments, "
            "and parameters. Do not dump the raw .mmt text to the "
            "user. Summarise or reference the relevant parts."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "model_name": {
                    "type": "string",
                    "description": (
                        "Name of the library model "
                        "(from the [LIBRARY MODELS] catalog)"
                    ),
                }
            },
            "required": ["model_name"],
        },
    },
    {
        "type": "function",
        "name": "get_current_model_definition",
        "description": (
            "Look up the .mmt definition of the user's own combined model "
            "as it is currently assembled — PK, absorption, effect "
            "compartments, PD and derived variables cross-linked into one "
            "model. Use this when the user asks about how their specific "
            "model is put together and the individual library definitions "
            "are not enough. IMPORTANT: the numeric literals in the result "
            "are library placeholders, NOT the user's values — the "
            "authoritative parameter values and units are the ones in "
            "[CURRENT USER CONTEXT]. Do not dump the raw .mmt text to the "
            "user. Summarise or reference the relevant parts."
        ),
        "parameters": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
]

_SEARCH_DOCUMENTS_TOOL = {
    "type": "function",
    "name": "search_documents",
    "description": (
        "Search the app's library of reference documents (for example PK/PD "
        "papers, textbooks and manuals) for passages relevant to a question. "
        "Use it for questions about PK/PD concepts, methods, terminology or "
        "best practice, before answering from memory. "
        "This is a semantic search, so write the query as a short question or "
        "statement about one topic. Returns the most relevant passages with "
        "their source and pages. When your answer draws on a relevant "
        "passage, cite it with the link given in its heading."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "query": {
                "type": "string",
                "description": "A short question or statement about one topic",
            }
        },
        "required": ["query"],
    },
}

# Limit repeated tool calls.
MAX_TOOL_ROUNDS = 4


def _get_current_model_definition(conversation):
    """Return the assembled .mmt for the conversation's project model."""
    if conversation is None:
        return "No project is associated with this conversation."
    try:
        project = conversation.get_project()
        if project is None:
            return "No project is associated with this conversation."
        model = project.pk_models.order_by("pk").first()
        if model is None:
            return (
                "No model has been configured for this project yet. The user "
                "needs to choose a PK and/or PD model in the Model tab first."
            )
        return (
            f"Current combined model: {model.name}\n"
            "NOTE: the numeric literals below are library placeholders. The "
            "user's actual parameter values and units are the ones given in "
            "[CURRENT USER CONTEXT].\n\n"
            f"```\n{model.get_mmt()}\n```"
        )
    except Exception:
        logger.exception(
            "[chatbot] tool get_current_model_definition error"
        )
        return "Error looking up the current model definition."


_SEARCH_RESULT_REMINDER = (
    "These passages are candidates and may not be relevant. Use one only if "
    "it bears on the question, and do not mention the others. The user "
    "cannot see these passages: cite one you use with the markdown link "
    "given in its heading, copied exactly, e.g. "
    "[file.pdf, pp. 3–4](/api/documents/1/download/#page=3). If a heading has "
    "no link, cite it by file name and pages, e.g. (file.pdf, pp. 3–4)."
)


def _conversation_project_id(conversation):
    project = conversation.get_project() if conversation is not None else None
    return project.id if project is not None else None


def _search_documents(query, conversation=None):
    try:
        hits = search(
            get_client(), query, project_id=_conversation_project_id(conversation)
        )
        document_ids = _document_ids(hits)
        passages = "\n\n".join(_format_hit(hit, document_ids) for hit in hits)
    except Exception:
        logger.exception("[chatbot] tool search_documents error")
        return "Error searching the documents."
    if not hits:
        return "No matching passages found."
    return f"{_SEARCH_RESULT_REMINDER}\n\n{passages}"


def _hit_document_key(hit):
    """How a hit finds its Document: project chunks record the document's id,
    shared ones are matched by file name."""
    return hit.get("document_id") if hit.get("project") else hit.get("filename")


def _document_ids(hits):
    """Map the hits' keys (see _hit_document_key) to the id, the source URL
    (empty for a PDF) and the update time of their Documents."""
    shared = {h.get("filename") for h in hits if not h.get("project")}
    project = {h.get("document_id") for h in hits if h.get("project")}
    documents = (
        Document.objects.filter(
            Q(project__isnull=True, filename__in=shared)
            | Q(project__isnull=False, id__in=project)
        )
        .exclude(file="")
        .values_list("id", "filename", "project_id", "source_url", "updated_at")
    )
    return {
        (id if project_id else filename): (id, source_url, updated_at)
        for id, filename, project_id, source_url, updated_at in documents
    }


def _format_hit(hit, document_ids):
    filename = hit.get("filename")
    pages = hit.get("pages")
    label = filename
    anchor = ""
    if pages:
        first, last = pages[0], pages[-1]
        label += f", p. {first}" if first == last else f", pp. {first}–{last}"
        anchor = f"#page={first}"
    key = _hit_document_key(hit)
    origin = "From the user's uploaded document" if hit.get("project") else "From"
    if key in document_ids:
        document_id, source_url, updated_at = document_ids[key]
        # a web page is cited by its own address
        url = source_url or reverse("document-download", args=[document_id])
        source = f"{origin} [{label}]({url}{'' if source_url else anchor})"
        if source_url and updated_at:
            # the page may have changed since, so say how old the passage is
            source += f" (fetched {updated_at:%-d %b %Y})"
    else:
        source = f"{origin} {label}"
    headings = hit.get("headings")
    if headings:
        source += f" ({' > '.join(headings)})"
    return f"{source}:\n{hit.get('raw_text')}"


def _execute_tool(name, arguments, conversation=None):
    """Execute a tool call and return the result string."""
    if name == "get_current_model_definition":
        return _get_current_model_definition(conversation)

    if name == "search_documents":
        return _search_documents(arguments.get("query", ""), conversation)

    if name == "get_library_model_definition":
        model_name = arguments.get("model_name", "")
        try:
            for Model in [PharmacokineticModel, PharmacodynamicModel]:
                try:
                    m = Model.objects.get(
                        name__iexact=model_name, is_library_model=True
                    )
                    return (
                        f"Model: {m.name}\n"
                        f"Type: {m.model_type}\n"
                        f"Description: {m.description}\n\n"
                        f"```\n{m.mmt}\n```"
                    )
                except Model.DoesNotExist:
                    continue

            return f"No library model found with name '{model_name}'."
        except Exception:
            logger.exception(
                "[chatbot] tool get_library_model_definition error"
            )
            return "Error looking up model."

    logger.warning("[chatbot] unknown tool called: %s", name)
    return f"Unknown tool: {name}"


def _sse(data):
    """Format a single SSE event line."""
    if isinstance(data, str):
        return f"data: {data}\n\n"
    return f"data: {json.dumps(data)}\n\n"


def _text_delta(text_id, delta):
    """Format a Vercel AI SDK text-delta SSE event."""
    return _sse({"type": "text-delta", "id": text_id, "delta": delta})


_IO_LOG_MAX = 200000


def _log_io(req_id, label, content):
    """Emit a banner-delimited block to the chatbot logger so I/O is
    easy to scan in dev logs. Long content is truncated at _IO_LOG_MAX."""
    if not isinstance(content, str):
        content = str(content)
    body = content
    if len(body) > _IO_LOG_MAX:
        body = (
            body[:_IO_LOG_MAX]
            + f"\n... [truncated, full length {len(content)} chars]"
        )
    sep = "─" * 60
    logger.debug("\n%s\n[%s] %s\n%s\n%s", sep, req_id, label, body, sep)


_KNOWN_STREAM_EVENTS = {
    "response.created",
    "response.in_progress",
    "response.output_item.done",
    "response.content_part.added",
    "response.content_part.done",
    "response.output_text.done",
    "response.reasoning_summary_part.added",
    "response.reasoning_summary_part.done",
    "response.reasoning_summary_text.delta",
    "response.reasoning_summary_text.done",
    "response.function_call_arguments.done",
}


def _process_response_stream(stream):
    """Consume a Responses API stream, yielding tagged tuples.

    Yields in order:
      ("text", delta)         — incremental text content
      ("tool_call", {...})    — completed tool call (after stream ends)
      ("error", str)          — stream-level error / failure / incomplete
      ("usage", TokenUsage)   — token usage of the response, if reported
      ("output_items", [...]) — raw output items for multi-turn input (last)
    """
    tool_calls_acc = {}
    output_items = []
    error_msg = None
    usage = None

    for event in stream:
        etype = event.type

        if etype == "response.output_text.delta":
            yield ("text", event.delta)

        elif etype == "response.output_item.added":
            item = event.item
            if item.type == "function_call":
                tool_calls_acc[event.output_index] = {
                    "call_id": item.call_id,
                    "name": item.name,
                    "arguments": "",
                }

        elif etype == "response.function_call_arguments.delta":
            idx = event.output_index
            if idx in tool_calls_acc:
                tool_calls_acc[idx]["arguments"] += event.delta

        elif etype == "response.function_call_arguments.done":
            idx = event.output_index
            if idx in tool_calls_acc:
                tool_calls_acc[idx]["arguments"] = event.arguments

        elif etype == "response.completed":
            output_items = list(getattr(event.response, "output", None) or [])
            usage = getattr(event.response, "usage", None)
            status = getattr(event.response, "status", None)
            if status in ("failed", "incomplete"):
                details = (
                    getattr(event.response, "incomplete_details", None)
                    or getattr(event.response, "error", None)
                )
                error_msg = f"response status={status}"
                if details:
                    error_msg += f": {details}"
                logger.error("[chatbot] %s", error_msg)

        elif etype == "error":
            error_msg = getattr(event, "message", None) or str(event)
            logger.error("[chatbot] stream error event: %s", error_msg)

        elif etype in ("response.failed", "response.incomplete"):
            response = getattr(event, "response", None)
            usage = getattr(response, "usage", None) or usage
            details = getattr(response, "incomplete_details", None)
            error_msg = f"{etype}: {details}" if details else etype
            logger.error("[chatbot] stream %s: %s", etype, error_msg)

        elif etype not in _KNOWN_STREAM_EVENTS:
            logger.debug("[chatbot] unhandled stream event: %s", etype)

    for tc in tool_calls_acc.values():
        if tc["name"]:
            yield ("tool_call", tc)

    if error_msg:
        yield ("error", error_msg)

    if usage is not None:
        yield ("usage", TokenUsage.from_response(usage))

    yield ("output_items", output_items)


DONE_TOKEN = "[DONE]"


def stream_chat_response(
    conversation: Conversation,
    new_user_message: str,
    context=None,
    kind: str | None = None,
):
    """Yield SSE events following the Vercel AI SDK data stream protocol.

    Uses the OpenAI Responses API via Portkey with store=False — we manage
    all conversation state ourselves in the DB.
    """
    req_id = uuid.uuid4().hex[:8]
    try:
        logger.info("[chatbot] [%s] conversation=%s", req_id, conversation.pk)

        conversation.add_user_message(new_user_message, kind=kind)

        _log_io(req_id, "USER MESSAGE", new_user_message)

        input_items = conversation.build_input_items()

        client = get_client()
        # before the prompt, so a chat that just ended is already in it
        summarize_others(conversation, client)

        assistant_text_parts = []
        instructions = _build_system_prompt(context, conversation=conversation)
        message_id = str(uuid.uuid4())

        _log_io(
            req_id,
            f"SYSTEM PROMPT ({len(instructions)} chars, json indented for the log)",
            _build_system_prompt(context, conversation=conversation, indent=2),
        )

        pricing = get_model_pricing()
        tools = _STATIC_TOOLS
        if document_search_enabled():
            tools = tools + [_SEARCH_DOCUMENTS_TOOL]

        yield _sse({"type": "start", "messageId": message_id})

        stream_error = None

        # Tool calls remain in memory; only assistant text is persisted.
        for _round in range(MAX_TOOL_ROUNDS + 1):
            yield _sse({"type": "start-step"})

            stream = client.responses.create(
                model=settings.CHATBOT_MODEL,
                instructions=instructions,
                input=input_items,
                tools=tools,
                stream=True,
                store=False,
                reasoning={"effort": "low"},
                tool_choice="none" if _round == MAX_TOOL_ROUNDS else "auto",
            )

            text_id = str(uuid.uuid4())
            text_started = False
            tool_calls = []
            output_items = []

            for kind, content in _process_response_stream(stream):
                if kind == "text":
                    if not text_started:
                        yield _sse({"type": "text-start", "id": text_id})
                        text_started = True
                    yield _text_delta(text_id, content)
                    assistant_text_parts.append(content)

                elif kind == "tool_call":
                    tool_calls.append(content)

                elif kind == "output_items":
                    output_items = content

                elif kind == "error":
                    stream_error = content

                elif kind == "usage":
                    # Every round is billed, including failed ones.
                    try:
                        cost = record_usage(conversation.user, content, pricing)
                        logger.info(
                            "[chatbot] [%s] usage: in=%s out=%s cost=$%.6f",
                            req_id,
                            content.input_tokens,
                            content.output_tokens,
                            cost,
                        )
                    except Exception:
                        logger.exception(
                            "[chatbot] [%s] error recording usage", req_id
                        )

            if text_started:
                yield _sse({"type": "text-end", "id": text_id})

            yield _sse({"type": "finish-step"})

            if stream_error:
                logger.error(
                    "[chatbot] [%s] aborted: %s", req_id, stream_error
                )
                yield _sse({
                    "type": "error",
                    "errorText": (
                        "The assistant ran into a problem mid-response. "
                        "Please try again."
                    ),
                })
                yield _sse(DONE_TOKEN)
                # Don't persist partial output — would confuse the model on
                # subsequent turns when fed back via build_input_items.
                return

            if not tool_calls:
                break

            input_items = list(input_items) + list(output_items)
            for tc in tool_calls:
                try:
                    args = json.loads(tc["arguments"] or "{}")
                except (ValueError, TypeError):
                    args = {}
                _log_io(req_id, f"TOOL CALL {tc['name']}", tc["arguments"])
                result = _execute_tool(
                    tc["name"], args, conversation=conversation
                )
                _log_io(req_id, f"TOOL RESULT {tc['name']}", result)
                input_items.append({
                    "type": "function_call_output",
                    "call_id": tc["call_id"],
                    "output": result,
                })
        else:
            logger.warning(
                "[chatbot] [%s] tool loop exhausted after %d rounds",
                req_id, MAX_TOOL_ROUNDS + 1,
            )

        yield _sse({"type": "finish"})
        yield _sse(DONE_TOKEN)
        try:
            conversation.save_assistant_message(assistant_text_parts)
        except Exception:
            logger.exception(
                "[chatbot] [%s] error saving assistant message", req_id
            )
        set_title_if_default(conversation, client)
        _log_io(req_id, "ASSISTANT FINAL", "".join(assistant_text_parts))
        logger.info("[chatbot] [%s] done", req_id)

    except Exception:
        logger.exception("[chatbot] [%s] streaming error", req_id)
        yield _sse({
            "type": "error",
            "errorText": "An error occurred. Please try again.",
        })
        yield _sse(DONE_TOKEN)
