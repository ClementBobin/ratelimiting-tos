"""Local server: serves the lab UI and relays API calls (avoids CORS, keeps rate-limit headers)."""

from __future__ import annotations

import html
import json
import mimetypes
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from .core import TestFailure, get_response

WEB_DIR = Path(__file__).parent / "web"
PROXIED = {"/health", "/api/demo/unlimited", "/api/demo/fixed-window", "/api/demo/token-bucket"}
FORWARDED = ("Content-Type", "Retry-After", "RateLimit-Limit", "RateLimit-Remaining")


def serve(base_url: str, port: int = 0, open_browser: bool = True) -> int:
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            path = urlsplit(self.path).path
            if path == "/__config":
                self._send(200, json.dumps({"apiBase": base_url}).encode(), "application/json")
            elif path in PROXIED:
                self._relay(path)
            else:
                self._static("index.html" if path == "/" else path.removeprefix("/static/"))

        def _relay(self, path: str) -> None:
            try:
                r = get_response(f"{base_url}{path}")
                headers = {n: r.headers.get(n, "") for n in FORWARDED}
                self._send(r.status, r.body, headers["Content-Type"] or "application/json", headers)
            except TestFailure as exc:
                self._send(502, json.dumps({"error": str(exc)}).encode(), "application/json")

        def _static(self, name: str) -> None:
            file = WEB_DIR / Path(name).name  # flat directory: blocks path traversal
            if not file.is_file():
                self._send(404, b"Not found", "text/plain; charset=utf-8")
                return
            kind = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
            self._send(200, file.read_bytes(), f"{kind}; charset=utf-8" if kind.startswith("text") or kind.endswith("javascript") else kind)

        def _send(self, status: int, body: bytes, kind: str, headers: dict | None = None) -> None:
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            for name, value in (headers or {}).items():
                if value and name.lower() != "content-type":
                    self.send_header(name, value)
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *_args) -> None:
            pass

    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    except OSError as exc:
        print(f"Could not start the lab server: {exc}", file=sys.stderr)
        return 1
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"Rate Limiting Lab  →  {url}\nAPI target          →  {html.escape(base_url)}\nCtrl+C to stop.")
    if open_browser and not webbrowser.open(url):
        print("No browser opened automatically; open the URL above.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0
