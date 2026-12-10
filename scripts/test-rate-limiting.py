#!/usr/bin/env python3
"""Rate-limiting lab: a browser-based live demo (default) or a terminal comparison (--cli)."""

from __future__ import annotations

import argparse
import sys
from urllib.parse import urlsplit

from lab.core import TestFailure, positive_int_from_env, print_report, test_endpoint
from lab.server import serve


def run_cli(base_url: str) -> int:
    count = positive_int_from_env("RATE_LIMIT_TEST_REQUESTS", 10, 2)
    timeout = positive_int_from_env("RATE_LIMIT_TEST_WAIT_SECONDS", 30, 0)
    print(f"Testing {count} requests per endpoint against {base_url}")
    try:
        results = [test_endpoint(base_url, e, count, timeout) for e in ("unlimited", "fixed-window", "token-bucket")]
    except TestFailure as exc:
        print(f"\nFAILED: {exc}", file=sys.stderr)
        return 1
    print_report(results, count)
    print("\nAll rate-limiting checks passed.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base_url", nargs="?", default="http://localhost:5080", help="API base URL")
    parser.add_argument("--cli", action="store_true", help="terminal comparison instead of the lab UI")
    parser.add_argument("--port", type=int, default=0, help="lab UI port (default: random free port)")
    parser.add_argument("--no-browser", action="store_true", help="do not open the browser automatically")
    args = parser.parse_args()

    parts = urlsplit(args.base_url)
    if parts.scheme not in {"http", "https"} or not parts.netloc or parts.query or parts.fragment:
        parser.error("base_url must be an http(s) URL without a query or fragment.")
    base_url = args.base_url.rstrip("/")
    try:
        if args.cli:
            return run_cli(base_url)
    except TestFailure as exc:
        parser.error(str(exc))
    return serve(base_url, args.port, not args.no_browser)


if __name__ == "__main__":
    raise SystemExit(main())
