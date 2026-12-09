#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
import socket
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from unittest import mock

from django.test import SimpleTestCase, override_settings

from pkpdapp.utils import safe_fetch
from pkpdapp.utils.safe_fetch import FetchError, canonical_url, fetch_url

PAGES = {
    "/page": (
        200,
        "text/html; charset=utf-8",
        b"<html><body><p>Hello</p></body></html>",
    ),
    "/text": (200, "text/plain", b"plain words"),
    "/pdf": (200, "application/pdf", b"%PDF-1.4 fake"),
    "/fake-pdf": (200, "application/pdf", b"<html>not a pdf</html>"),
    "/image": (200, "image/png", b"\x89PNG"),
    "/sniffed": (200, "application/octet-stream", b"<html>hi</html>"),
    "/empty": (200, "text/html", b"   "),
    "/missing": (404, "text/html", b"gone"),
    "/big": (200, "text/html", b"<p>" + b"x" * 5000 + b"</p>"),
    "/robots.txt": (200, "text/plain", b"User-agent: *\nDisallow: /private\n"),
    "/private": (200, "text/html", b"<p>secret</p>"),
}


class _Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/loop":
            self.send_response(302)
            self.send_header("Location", "/loop")
            self.end_headers()
            return
        if self.path == "/to-page":
            self.send_response(301)
            self.send_header("Location", "/page")
            self.end_headers()
            return
        if self.path == "/to-metadata":
            self.send_response(302)
            self.send_header("Location", "http://169.254.169.254/latest/meta-data/")
            self.end_headers()
            return
        status, content_type, body = PAGES.get(
            self.path, (404, "text/plain", b"not found")
        )
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


@override_settings(URL_FETCH_ALLOWED_HOSTS=["localhost"])
class TestFetchUrl(SimpleTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), _Handler)
        cls.base = f"http://localhost:{cls.server.server_address[1]}"
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        super().tearDownClass()

    def fetch(self, path, **kwargs):
        kwargs.setdefault("respect_robots", False)
        return fetch_url(self.base + path, **kwargs)

    def test_html(self):
        result = self.fetch("/page")
        self.assertEqual(result.kind, "html")
        self.assertEqual(result.charset, "utf-8")
        self.assertIn(b"Hello", result.body)
        self.assertEqual(result.url, self.base + "/page")

    def test_text_and_pdf(self):
        self.assertEqual(self.fetch("/text").kind, "text")
        self.assertEqual(self.fetch("/pdf").kind, "pdf")

    def test_sniffs_html_without_a_content_type(self):
        self.assertEqual(self.fetch("/sniffed").kind, "html")

    def test_follows_a_redirect(self):
        result = self.fetch("/to-page")
        self.assertEqual(result.url, self.base + "/page")

    def test_redirect_loop(self):
        with self.assertRaisesRegex(FetchError, "too many times"):
            self.fetch("/loop")

    def test_error_status(self):
        with self.assertRaisesRegex(FetchError, "404"):
            self.fetch("/missing")

    def test_unsupported_content_type(self):
        with self.assertRaisesRegex(FetchError, "unsupported content type"):
            self.fetch("/image")

    def test_pdf_content_type_without_pdf_content(self):
        with self.assertRaisesRegex(FetchError, "unsupported content type"):
            self.fetch("/fake-pdf")

    def test_kinds_are_restricted(self):
        with self.assertRaisesRegex(FetchError, "unsupported content type"):
            self.fetch("/pdf", kinds=("html",))

    def test_empty_page(self):
        with self.assertRaisesRegex(FetchError, "empty"):
            self.fetch("/empty")

    def test_too_big(self):
        with self.assertRaisesRegex(FetchError, "larger than"):
            self.fetch("/big", max_bytes=1000)

    def test_robots_disallow(self):
        with self.assertRaisesRegex(FetchError, "robots.txt"):
            self.fetch("/private", respect_robots=True)
        self.assertEqual(self.fetch("/page", respect_robots=True).kind, "html")

    def test_redirect_to_a_private_address_is_refused(self):
        with self.assertRaisesRegex(FetchError, "not a public web address"):
            self.fetch("/to-metadata")

    def test_connection_refused(self):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        with self.assertRaisesRegex(FetchError, "not be reached|Could not connect"):
            fetch_url(f"http://localhost:{port}/", respect_robots=False)


class TestRefusedAddresses(SimpleTestCase):
    """With nothing allow-listed, nothing private can be reached. Nothing here
    connects: the check is made before."""

    def test_private_addresses(self):
        for url in [
            "http://127.0.0.1/",
            "http://localhost/",
            "http://0.0.0.0/",
            "http://10.1.2.3/",
            "http://172.16.0.1/",
            "http://192.168.1.1/",
            "http://169.254.169.254/latest/meta-data/",
            "http://[::1]/",
            "http://[fe80::1]/",
            "http://[fd00::1]/",
            "http://[::ffff:127.0.0.1]/",
            "http://[::ffff:169.254.169.254]/",
            "http://[64:ff9b::7f00:1]/",
            "http://[2002:7f00:1::]/",
            "http://2130706433/",  # 127.0.0.1 as one number
            "http://0x7f.0.0.1/",
            "http://100.64.0.1/",  # carrier-grade NAT
        ]:
            with self.subTest(url=url):
                with self.assertRaises(FetchError):
                    fetch_url(url, respect_robots=False)

    def test_a_public_address_is_accepted(self):
        self.assertTrue(safe_fetch.is_public_address("93.184.216.34"))
        self.assertTrue(safe_fetch.is_public_address("2606:2800:220:1::1946"))

    def test_one_private_address_among_public_ones_is_refused(self):
        infos = [
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("93.184.216.34", 80)),
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.0.0.1", 80)),
        ]
        with mock.patch.object(safe_fetch.socket, "getaddrinfo", return_value=infos):
            with self.assertRaises(FetchError):
                safe_fetch.check_url("http://example.com/")

    def test_a_host_that_changes_its_answer_is_refused(self):
        """DNS rebinding: public when the URL is checked, private when the
        connection is made. The connection checks again, on its own lookup."""
        public = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("93.184.216.34", 80))]
        private = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 80))]
        answers = [public, private, private]
        with mock.patch.object(
            safe_fetch.socket, "getaddrinfo", side_effect=lambda *a, **k: answers.pop(0)
        ):
            safe_fetch.check_url("http://rebind.example.com/")
            with self.assertRaisesRegex(FetchError, "not a public web address"):
                fetch_url("http://rebind.example.com/", respect_robots=False)

    def test_unknown_host(self):
        with mock.patch.object(
            safe_fetch.socket, "getaddrinfo", side_effect=socket.gaierror
        ):
            with self.assertRaisesRegex(FetchError, "could not be found"):
                safe_fetch.check_url("http://nowhere.invalid/")


class TestCanonicalUrl(SimpleTestCase):
    def test_canonical_form(self):
        self.assertEqual(
            canonical_url("HTTPS://Example.COM:443/a/b?q=1#frag"),
            "https://example.com/a/b?q=1",
        )
        self.assertEqual(canonical_url("http://example.com"), "http://example.com/")
        self.assertEqual(
            canonical_url("http://example.com:80/x"), "http://example.com/x"
        )

    def test_refused_urls(self):
        for url in [
            "",
            "example.com",
            "ftp://example.com/",
            "file:///etc/passwd",
            "javascript:alert(1)",
            "http://",
            "http://user:pass@example.com/",
            "http://user@example.com/",
            "http://example.com:8080/",
            "http://example.com:22/",
            "http://example.com:notaport/",
            "http://example.com/" + "a" * 2100,
        ]:
            with self.subTest(url=url):
                with self.assertRaises(FetchError):
                    canonical_url(url)

    def test_other_ports_for_an_allowed_host(self):
        with override_settings(URL_FETCH_ALLOWED_HOSTS=["localhost"]):
            self.assertEqual(
                canonical_url("http://localhost:8000/a"), "http://localhost:8000/a"
            )
