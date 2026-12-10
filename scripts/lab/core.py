"""Contract checks, burst/recovery measurement and the terminal report (CLI mode)."""

from __future__ import annotations

import json
import os
import sys
import time
from dataclasses import dataclass, field
from datetime import datetime
from http.client import HTTPMessage
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


POLL_INTERVAL_SECONDS = 0.25
REQUEST_TIMEOUT_SECONDS = 10


class TestFailure(Exception):
    pass


@dataclass
class Response:
    status: int
    headers: HTTPMessage
    body: bytes


@dataclass
class EndpointResult:
    name: str
    accepted: int
    rejected: int
    burst_seconds: float
    recovery_seconds: float | None = None
    recovery_probes: int = 0
    remaining_history: list[int] = field(default_factory=list)


def positive_int_from_env(name: str, default: int, minimum: int) -> int:
    value = os.environ.get(name, str(default))
    try:
        parsed = int(value, 10)
    except ValueError as exc:
        raise TestFailure(f"{name} must be an integer.") from exc
    if parsed < minimum:
        qualifier = "non-negative" if minimum == 0 else f"at least {minimum}"
        raise TestFailure(f"{name} must be {qualifier}.")
    return parsed


def get_response(url: str) -> Response:
    request = Request(url, headers={"Accept": "application/json"})
    try:
        with urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
            return Response(response.status, response.headers, response.read())
    except HTTPError as response:
        return Response(response.code, response.headers, response.read())
    except (URLError, TimeoutError, OSError) as exc:
        raise TestFailure(f"Request to {url} failed: {exc}") from exc


def parse_json(response: Response, endpoint: str) -> dict:
    try:
        payload = json.loads(response.body)
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise TestFailure(f"{endpoint} returned invalid JSON.") from exc
    if not isinstance(payload, dict):
        raise TestFailure(f"{endpoint} returned a JSON value that was not an object.")
    return payload


def check_success(response: Response, endpoint: str) -> None:
    if response.status != 200:
        raise TestFailure(f"{endpoint} returned unexpected HTTP {response.status}; expected 200.")
    payload = parse_json(response, endpoint)
    timestamp = payload.get("timestamp")
    if (
        payload.get("mode") != endpoint
        or payload.get("message") != "Request accepted."
        or not isinstance(timestamp, str)
    ):
        raise TestFailure(f"{endpoint} returned an unexpected success response body.")
    try:
        datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
    except ValueError as exc:
        raise TestFailure(f"{endpoint} returned an invalid timestamp.") from exc


def check_rate_limit_error(response: Response, endpoint: str) -> None:
    if response.status != 429:
        raise TestFailure(f"{endpoint} returned unexpected HTTP {response.status}; expected 429.")
    payload = parse_json(response, endpoint)
    retry_header = response.headers.get("Retry-After", "")
    retry_body = payload.get("retryAfterSeconds")
    if (
        not isinstance(payload.get("error"), str)
        or not payload["error"]
        or not isinstance(retry_body, int)
        or isinstance(retry_body, bool)
        or retry_body < 1
        or not retry_header.isdigit()
        or int(retry_header) != retry_body
    ):
        raise TestFailure(
            f"{endpoint} returned HTTP 429 without matching error JSON and Retry-After values."
        )
    if endpoint == "token-bucket":
        remaining = payload.get("remainingTokens")
        if not isinstance(remaining, int) or isinstance(remaining, bool) or remaining != 0:
            raise TestFailure("token-bucket 429 JSON must report zero remaining tokens.")


def check_token_bucket_headers(response: Response) -> None:
    limit_header = response.headers.get("RateLimit-Limit", "")
    remaining_header = response.headers.get("RateLimit-Remaining", "")
    if not limit_header.isdigit() or not remaining_header.isdigit():
        raise TestFailure(
            "token-bucket returned invalid RateLimit-Limit or RateLimit-Remaining headers."
        )
    limit = int(limit_header)
    remaining = int(remaining_header)
    if limit < 1 or remaining > limit or (response.status == 429 and remaining != 0):
        raise TestFailure("token-bucket returned inconsistent rate-limit headers.")
    if response.status == 200:
        body_remaining = parse_json(response, "token-bucket").get("remainingTokens")
        if (not isinstance(body_remaining, int) or isinstance(body_remaining, bool)
                or body_remaining != remaining):
            raise TestFailure("token-bucket JSON remainingTokens did not match RateLimit-Remaining.")


def check_limited_response(response: Response, endpoint: str) -> None:
    if response.status == 200:
        check_success(response, endpoint)
    elif response.status == 429:
        check_rate_limit_error(response, endpoint)
    else:
        raise TestFailure(f"{endpoint} returned unexpected HTTP {response.status}; expected 200 or 429.")
    if endpoint == "token-bucket":
        check_token_bucket_headers(response)


def wait_for_recovery(base_url: str, endpoint: str, timeout: int) -> tuple[float, int]:
    started = time.monotonic()
    deadline = started + timeout
    probes = 0
    while True:
        response = get_response(f"{base_url}/api/demo/{endpoint}")
        probes += 1
        check_limited_response(response, endpoint)
        if response.status == 200:
            return time.monotonic() - started, probes

        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TestFailure(
                f"{endpoint} did not admit a request within {timeout}s after the burst; "
                "increase RATE_LIMIT_TEST_WAIT_SECONDS or check the limiter configuration."
            )
        time.sleep(min(POLL_INTERVAL_SECONDS, remaining))


def test_endpoint(
    base_url: str,
    endpoint: str,
    request_count: int,
    timeout: int,
    progress_callback=None,
) -> EndpointResult:
    accepted = 0
    rejected = 0
    burst_started: float | None = None
    readiness_deadline = time.monotonic() + timeout
    remaining_history: list[int] = []

    for request_number in range(request_count):
        while True:
            response = get_response(f"{base_url}/api/demo/{endpoint}")
            if endpoint == "unlimited":
                check_success(response, endpoint)
                break

            check_limited_response(response, endpoint)
            if request_number == 0 and response.status == 429:
                remaining = readiness_deadline - time.monotonic()
                if remaining <= 0:
                    raise TestFailure(
                        f"{endpoint} was already exhausted for {timeout}s; "
                        "increase RATE_LIMIT_TEST_WAIT_SECONDS or restart the API."
                    )
                time.sleep(min(POLL_INTERVAL_SECONDS, remaining))
                continue
            break

        if burst_started is None:
            burst_started = time.monotonic()
        if response.status == 200:
            accepted += 1
        else:
            rejected += 1
        if endpoint == "token-bucket":
            remaining_history.append(int(response.headers["RateLimit-Remaining"]))
        if progress_callback is not None:
            progress_callback(endpoint, request_number + 1, request_count, accepted, rejected)

    if endpoint == "unlimited" and rejected:
        raise TestFailure("unlimited unexpectedly rejected requests.")
    if endpoint != "unlimited" and (accepted == 0 or rejected == 0):
        raise TestFailure(
            f"{endpoint} must show both accepted and rejected requests; "
            "increase RATE_LIMIT_TEST_REQUESTS if it does not exceed the configured limit."
        )

    burst_seconds = time.monotonic() - (
        burst_started if burst_started is not None else time.monotonic()
    )
    result = EndpointResult(endpoint, accepted, rejected, burst_seconds, remaining_history=remaining_history)
    if endpoint != "unlimited":
        result.recovery_seconds, result.recovery_probes = wait_for_recovery(base_url, endpoint, timeout)
    return result


def print_report(results: list[EndpointResult], request_count: int) -> None:
    print(f"\nMeasured results ({request_count} sequential requests per endpoint)")
    print(
        f"{'Endpoint':<16}{'Accepted':>10}{'429':>8}{'Burst':>12}"
        f"{'Recovery / probes':>22}"
    )
    for result in results:
        recovery = (
            "control"
            if result.recovery_seconds is None
            else f"{result.recovery_seconds:.2f}s / {result.recovery_probes}"
        )
        print(
            f"{result.name:<16}{result.accepted:>5}/{request_count:<5}"
            f"{result.rejected:>8}{result.burst_seconds:>11.2f}s{recovery:>22}"
        )

    by_name = {result.name: result for result in results}
    fixed = by_name["fixed-window"]
    bucket = by_name["token-bucket"]
    print("\nWhat this run shows")
    print(
        f"- The unlimited control accepted {by_name['unlimited'].accepted}/{request_count} requests. "
        f"Both limiters accepted and rejected requests during the burst."
    )
    print(
        f"- After exhaustion, the next fixed-window request was accepted after about "
        f"{fixed.recovery_seconds:.2f}s; token-bucket recovery took about {bucket.recovery_seconds:.2f}s "
        f"(polled every {POLL_INTERVAL_SECONDS:.2f}s)."
    )
    print("\nTrade-offs and conclusion")
    print(
        "- Fixed window is simple and inexpensive, but traffic near adjacent window boundaries can burst."
    )
    print(
        "- Token bucket permits a configured burst, then replenishes gradually; "
        "this is the smoother recovery policy here."
    )
    print(
        "- Memory-backed token state is per process; Redis shares atomic bucket state "
        "across API instances, at the cost of an external dependency."
    )
    print(
        "- Choose fixed window for a simple quota, or token bucket when smoothing "
        "sustained traffic matters; use Redis when instances must share token state."
    )
    print(
        "  This sequential, single-client run compares behavior, not throughput, "
        "boundary bursts, or multi-instance consistency."
    )
