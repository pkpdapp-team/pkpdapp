#
# This file is part of PKPDApp (https://github.com/pkpdapp-team/pkpdapp) which
# is released under the BSD 3-clause license. See accompanying LICENSE.md for
# copyright notice and full license details.
#
"""Fetch a web page on behalf of a user, without letting them reach our network.

The server can reach internal services (the database, Qdrant, cloud metadata),
so a URL given by a user must never be fetched naively. This module is the only
place that should fetch such URLs: the documents a user adds to a project use
it, and so can the chatbot if it is given a tool to fetch a page.

What it guarantees, for the URL and for every redirect it follows:

- only http and https, on the allowed ports, with no credentials in the URL
- the host must resolve only to public addresses; the check is made when the
  socket is opened, on the very addresses connected to, so a host that answers
  differently the second time (DNS rebinding) cannot get past it
- no proxies, at most `MAX_REDIRECTS` redirects, a size limit on the decoded
  body, and a limit on the total time
- only the content types asked for (html, plain text, pdf), with pdfs and html
  recognised by their content when the server does not say

It does not depend on the models, so it can be used from anywhere.
"""
import ipaddress
import logging
import socket
import time
from dataclasses import dataclass
from urllib import robotparser
from urllib.parse import unquote, urljoin, urlsplit, urlunsplit

import requests
from django.conf import settings
from requests.adapters import HTTPAdapter
from urllib3.connection import HTTPConnection, HTTPSConnection
from urllib3.connectionpool import HTTPConnectionPool, HTTPSConnectionPool
from urllib3.util.connection import create_connection

logger = logging.getLogger(__name__)

MAX_REDIRECTS = 5
DEFAULT_PORTS = (80, 443)
ROBOTS_MAX_BYTES = 512 * 1024
PDF_MAGIC = b"%PDF-"
ALL_KINDS = ("html", "text", "pdf")
_REDIRECT_STATUSES = (301, 302, 303, 307, 308)
_CONTENT_TYPES = {
    "text/html": "html",
    "application/xhtml+xml": "html",
    "text/plain": "text",
    "application/pdf": "pdf",
}


def is_pdf(head: bytes) -> bool:
    """Whether content that starts with `head` is a PDF."""
    return head.startswith(PDF_MAGIC)


def file_is_pdf(file) -> bool:
    """Whether an open binary file is a PDF; it is left at the start."""
    head = file.read(len(PDF_MAGIC))
    file.seek(0)
    return is_pdf(head)


class FetchError(Exception):
    """A URL that was refused or could not be fetched; the message is for the
    user."""


@dataclass
class FetchResult:
    url: str  # after redirects
    kind: str  # "html", "text" or "pdf"
    body: bytes
    charset: str | None = None


# --- which addresses are allowed ---------------------------------------------


def _embedded_ipv4(address: ipaddress.IPv6Address):
    """The IPv4 address an IPv6 one carries (mapped, 6to4, Teredo, NAT64)."""
    if address.ipv4_mapped is not None:
        return address.ipv4_mapped
    if address.sixtofour is not None:
        return address.sixtofour
    if address.teredo is not None:
        return address.teredo[1]  # the client's; the server is checked below
    if address in ipaddress.ip_network("64:ff9b::/96"):
        return ipaddress.IPv4Address(int(address) & 0xFFFFFFFF)
    return None


def is_public_address(value) -> bool:
    """Whether an address is a public one: a destination on the internet, and
    not this machine, our network, link-local (cloud metadata) or reserved."""
    address = ipaddress.ip_address(value)
    if not address.is_global or address.is_multicast:
        return False
    if address.version == 6:
        embedded = _embedded_ipv4(address)
        if embedded is not None and not is_public_address(embedded):
            return False
        if address.teredo is not None and not is_public_address(address.teredo[0]):
            return False
    return True


def _host_is_allowed(host: str) -> bool:
    return host.lower() in {h.lower() for h in settings.URL_FETCH_ALLOWED_HOSTS}


def resolve_public(host: str, port: int) -> list[tuple]:
    """The addresses of a host, if all of them are public; else FetchError.

    Every address must be public, not just the one connected to, so a host
    that mixes public and private addresses is refused.
    """
    try:
        infos = socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)
    except socket.gaierror:
        raise FetchError(f"The host {host} could not be found.")
    if not infos:
        raise FetchError(f"The host {host} could not be found.")
    if not _host_is_allowed(host):
        for _, _, _, _, sockaddr in infos:
            if not is_public_address(sockaddr[0].split("%")[0]):
                raise FetchError(f"The host {host} is not a public web address.")
    return infos


# --- connecting only to checked addresses ------------------------------------


class _SafeConnectionMixin:
    """Opens the socket itself, to the addresses it has just checked, instead of
    letting urllib3 resolve the name again."""

    def _new_conn(self):
        infos = resolve_public(self._dns_host, self.port)
        error = None
        for _, _, _, _, sockaddr in infos:
            try:
                return create_connection(
                    (sockaddr[0], sockaddr[1]),
                    self.timeout,
                    source_address=self.source_address,
                    socket_options=self.socket_options,
                )
            except OSError as e:
                error = e
        raise FetchError(f"Could not connect to {self._dns_host}: {error}")


class _SafeHTTPConnection(_SafeConnectionMixin, HTTPConnection):
    pass


class _SafeHTTPSConnection(_SafeConnectionMixin, HTTPSConnection):
    pass


class _SafeHTTPPool(HTTPConnectionPool):
    ConnectionCls = _SafeHTTPConnection


class _SafeHTTPSPool(HTTPSConnectionPool):
    ConnectionCls = _SafeHTTPSConnection


class _SafeAdapter(HTTPAdapter):
    def init_poolmanager(self, *args, **kwargs):
        super().init_poolmanager(*args, **kwargs)
        # an own dict: the class-level one is shared with every other user
        self.poolmanager.pool_classes_by_scheme = {
            "http": _SafeHTTPPool,
            "https": _SafeHTTPSPool,
        }


def _session() -> requests.Session:
    session = requests.Session()
    session.trust_env = False  # no proxies, netrc or environment settings
    adapter = _SafeAdapter(max_retries=0)
    session.mount("http://", adapter)
    session.mount("https://", adapter)
    session.headers["User-Agent"] = settings.URL_FETCH_USER_AGENT
    return session


# --- the URL itself ----------------------------------------------------------


def canonical_url(url: str) -> str:
    """The URL in one form, so two spellings of a page are the same document:
    lower case scheme and host, default port dropped, no fragment, and a path.

    Raises FetchError for a URL that may not be fetched, judged on the text
    alone; the host is not looked up (see `check_url`).
    """
    url = (url or "").strip()
    if len(url) > 2048:
        raise FetchError("The URL is too long.")
    try:
        parts = urlsplit(url)
        port = parts.port
    except ValueError:
        raise FetchError("This is not a valid URL.")
    if parts.scheme.lower() not in ("http", "https"):
        raise FetchError("Only http and https URLs can be used.")
    host = (parts.hostname or "").lower()
    if not host:
        raise FetchError("The URL has no host.")
    if parts.username is not None or parts.password is not None or "@" in parts.netloc:
        raise FetchError("The URL must not contain a user name or password.")
    scheme = parts.scheme.lower()
    default = 443 if scheme == "https" else 80
    if port is not None and port not in DEFAULT_PORTS and not _host_is_allowed(host):
        raise FetchError(f"Port {port} is not allowed.")
    shown_host = f"[{host}]" if ":" in host else host
    netloc = shown_host if port in (None, default) else f"{shown_host}:{port}"
    return urlunsplit((scheme, netloc, parts.path or "/", parts.query, ""))


def url_filename(url: str, max_length: int = 255) -> str:
    """A readable name for a page, from its (canonical) URL: the host and the
    path. It is what a document made from the page is called."""
    parts = urlsplit(url)
    name = unquote(parts.netloc + parts.path).rstrip("/")
    if parts.query:
        name += f"?{unquote(parts.query)}"
    return name[:max_length]


def check_url(url: str) -> str:
    """The canonical form of a URL, if it may be fetched: well formed, and its
    host resolves to public addresses only. Raises FetchError otherwise.

    Cheap enough for a request handler. It is not what protects the fetch (that
    is `fetch_url`, which checks again, at connection time).
    """
    url = canonical_url(url)
    parts = urlsplit(url)
    port = parts.port or (443 if parts.scheme == "https" else 80)
    resolve_public(parts.hostname, port)
    return url


# --- fetching ----------------------------------------------------------------


def _kind_of(content_type: str, head: bytes) -> str | None:
    """"html", "text" or "pdf" from the content type, falling back to the start
    of the body when the server gives none or a generic one."""
    media = content_type.split(";")[0].strip().lower()
    if media in _CONTENT_TYPES:
        kind = _CONTENT_TYPES[media]
        if kind == "pdf" and not is_pdf(head):
            return None
        return kind
    if media in ("", "application/octet-stream", "binary/octet-stream"):
        if is_pdf(head):
            return "pdf"
        if head.lstrip()[:1] == b"<" and b"\x00" not in head[:512]:
            return "html"
    return None


def _charset(content_type: str) -> str | None:
    for part in content_type.split(";")[1:]:
        key, _, value = part.partition("=")
        if key.strip().lower() == "charset":
            return value.strip().strip("\"'") or None
    return None


def _get(
    session,
    url: str,
    max_bytes: int,
    timeout: float,
    deadline: float,
    accept: str,
) -> tuple[requests.Response, bytes]:
    """One request, with no redirect followed; the body, up to the limit."""
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise FetchError("Fetching the page took too long.")
    try:
        response = session.get(
            url,
            headers={"Accept": accept},
            timeout=(min(timeout, remaining), min(timeout, remaining)),
            allow_redirects=False,
            stream=True,
        )
    except FetchError:
        raise
    except requests.exceptions.SSLError:
        raise FetchError("The secure connection to the site failed.")
    except requests.exceptions.Timeout:
        raise FetchError("The site took too long to answer.")
    except requests.exceptions.RequestException as error:
        # a FetchError raised while connecting arrives wrapped
        cause = error.__cause__ or error.__context__
        while cause is not None:
            if isinstance(cause, FetchError):
                raise cause
            cause = cause.__cause__ or cause.__context__
        raise FetchError("The site could not be reached.")
    try:
        if response.status_code in _REDIRECT_STATUSES:
            return response, b""
        body = bytearray()
        for chunk in response.iter_content(chunk_size=64 * 1024):
            body.extend(chunk)
            if len(body) > max_bytes:
                raise FetchError(
                    f"The page is larger than {max_bytes // (1024 * 1024) or 1} MB."
                )
            if time.monotonic() > deadline:
                raise FetchError("Fetching the page took too long.")
        return response, bytes(body)
    except requests.exceptions.RequestException:
        raise FetchError("The page could not be read.")
    finally:
        response.close()


def _fetch(
    session,
    url: str,
    max_bytes: int,
    timeout: float,
    deadline: float,
    kinds: tuple,
) -> FetchResult:
    accept = ", ".join(
        t for t, kind in _CONTENT_TYPES.items() if kind in kinds
    )
    for _ in range(MAX_REDIRECTS + 1):
        url = canonical_url(url)
        response, body = _get(session, url, max_bytes, timeout, deadline, accept)
        if response.status_code in _REDIRECT_STATUSES:
            location = response.headers.get("Location")
            if not location:
                raise FetchError("The site redirected without saying where.")
            url = urljoin(url, location)
            continue
        if response.status_code != 200:
            raise FetchError(
                f"The site answered with an error ({response.status_code})."
            )
        content_type = response.headers.get("Content-Type", "")
        kind = _kind_of(content_type, body[:1024])
        if kind is None or kind not in kinds:
            media = content_type.split(";")[0].strip() or "unknown"
            raise FetchError(f"The page has an unsupported content type ({media}).")
        if not body.strip():
            raise FetchError("The page is empty.")
        return FetchResult(
            url=url, kind=kind, body=body, charset=_charset(content_type)
        )
    raise FetchError("The site redirected too many times.")


def robots_allows(session, url: str, timeout: float, deadline: float) -> bool:
    """Whether the site's robots.txt lets us fetch the URL. A site with no
    robots.txt, or one that cannot be read, allows it."""
    parts = urlsplit(url)
    robots_url = urlunsplit((parts.scheme, parts.netloc, "/robots.txt", "", ""))
    try:
        result = _fetch(
            session,
            robots_url,
            ROBOTS_MAX_BYTES,
            timeout,
            deadline,
            kinds=("text",),
        )
    except FetchError:
        return True
    parser = robotparser.RobotFileParser()
    parser.parse(result.body.decode(result.charset or "utf-8", "replace").splitlines())
    return parser.can_fetch(settings.URL_FETCH_USER_AGENT, url)


def fetch_url(
    url: str,
    kinds: tuple = ALL_KINDS,
    max_bytes: int | None = None,
    timeout: float | None = None,
    respect_robots: bool = True,
) -> FetchResult:
    """Fetch a page, or raise FetchError with a message fit to show the user.

    `kinds` are the kinds of content accepted: any of "html", "text", "pdf".
    The limits default to the URL_FETCH_* settings.
    """
    max_bytes = max_bytes or settings.URL_FETCH_MAX_BYTES
    timeout = timeout or settings.URL_FETCH_TIMEOUT
    deadline = time.monotonic() + 3 * timeout
    url = canonical_url(url)
    session = _session()
    try:
        if respect_robots and not robots_allows(session, url, timeout, deadline):
            raise FetchError("The site's robots.txt does not allow fetching this page.")
        return _fetch(session, url, max_bytes, timeout, deadline, kinds)
    finally:
        session.close()
