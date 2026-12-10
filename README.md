# Rate-limiting TOS demo

This is a standalone ASP.NET Core API project with no project references to the surrounding application. It compares three versions of the same API request:

| Mode | Endpoint | Behavior |
| --- | --- | --- |
| No rate limit | `GET /api/demo/unlimited` | Every request is accepted. |
| Fixed window | `GET /api/demo/fixed-window` | ASP.NET Core allows a configured number of requests per client IP in each time window. |
| Token bucket | `GET /api/demo/token-bucket` | A bucket allows a short burst and replenishes tokens over time; storage can be local memory or Redis. |

All successful endpoints return the same core JSON fields, with the selected mode in `mode`. A rejected request returns HTTP `429`, a JSON error, and a `Retry-After` header. The token-bucket endpoint also includes `RateLimit-Limit` and `RateLimit-Remaining` headers; successful token-bucket JSON includes the matching `remainingTokens` value.

## Run locally

From the repository root:

```bash
dotnet run --project TOS.RateLimiting --urls http://localhost:5080
```

The API is available at `http://localhost:5080`; `/` redirects to the unlimited endpoint and `/health` is a health check. Example requests:

```bash
curl -i http://localhost:5080/api/demo/unlimited
curl -i http://localhost:5080/api/demo/fixed-window
curl -i http://localhost:5080/api/demo/token-bucket
```

Start the visual lab in another terminal (Python 3.10+, standard library only):

```bash
python3 ./scripts/test-rate-limiting.py http://localhost:5080
```

It opens a browser lab with seven interactive stages (arrow keys): a clickable pipeline, a pros-and-cons film, hands-on fixed-window and token-bucket sandboxes, the real-API lab, a memory-vs-Redis comparison and a scenario picker, plus three live lanes that show every real request as it happens: accepted, 429, token balance and the Retry-After countdown. Controls: **Spend a token** (Space), **Fire burst** (B) sends the configured burst to all three routes at once, **Run full lab** also measures recovery (polled every 250 ms, so timings are approximate). **N** toggles speaker notes and **F** switches presentation mode. Options: `--port`, `--no-browser`, `--cli`. This is a single-client behavior demonstration, not a throughput, boundary-burst or multi-instance benchmark.

Lab layout: `scripts/test-rate-limiting.py` (entry point), `scripts/lab/core.py` (contract checks, CLI report), `scripts/lab/server.py` (UI server and API relay), `scripts/lab/web/` (`index.html`, `styles.css`, `slides.js`, `scenes.js`, `film.js`, `kit.js`, `app.js`). Edit lesson text in `slides.js` and the interactive scenes in `scenes.js` and `film.js`.

Terminal comparison: `python3 ./scripts/test-rate-limiting.py --cli http://localhost:5080` (`RATE_LIMIT_TEST_WAIT_SECONDS` and `RATE_LIMIT_TEST_REQUESTS` set the defaults). `./scripts/test-rate-limiting.sh` still works and opens the lab.

## Use Redis for the token bucket

Memory is the default and needs no additional service. To run the API with a Redis-backed token bucket, start the API and Redis together with Docker Compose:

```bash
docker compose up --build
```

The API is available at `http://localhost:5080`. Redis stays private on the Compose network, and Compose waits for it to become healthy before starting the API. Try the token-bucket endpoint with:

```bash
curl -i http://localhost:5080/api/demo/token-bucket
```

Stop the services with `docker compose down`. The named Redis volume keeps its data between restarts; remove it with `docker compose down --volumes` to reset the bucket state. `RateLimiting__Store` accepts `Memory` or `Redis`. Redis token consumption is performed atomically with a Lua script, so instances share a bucket. The fixed-window endpoint remains an in-process ASP.NET Core limiter; Redis is used by the token-bucket endpoint only. Use a valid Redis connection string/password for secured Redis instances.

## Configuration

Settings are in `appsettings.json` and can be overridden with environment variables:

| Setting | Default | Purpose |
| --- | --- | --- |
| `RateLimiting__FixedWindowPermitLimit` | `5` | Requests allowed per fixed window. |
| `RateLimiting__FixedWindowSeconds` | `10` | Fixed-window duration. |
| `RateLimiting__TokenLimit` | `5` | Token-bucket capacity / burst size. |
| `RateLimiting__TokensPerPeriod` | `5` | Number of tokens replenished per period. |
| `RateLimiting__ReplenishmentPeriodSeconds` | `10` | Token replenishment period. |
| `RateLimiting__Store` | `Memory` | Token-bucket backing store: `Memory` or `Redis`. |
| `Redis__ConnectionString` | `localhost:6379` | Redis connection string when Redis is selected. |

The in-memory token bucket is per process and resets on restart. Redis stores state centrally, so multiple API instances share a bucket. The fixed-window policy is local to this API process. For production behind a reverse proxy, configure trusted forwarded headers before using client IP as an identity key.

## TOS speaking outline (3–5 minutes)

### Competence

**Implement and validate API protection with rate limiting, including an algorithm choice and a distributed storage option.**

### Technical objective

Protect an API from excessive request bursts while comparing the observable behavior of an unprotected endpoint, a fixed-window limiter, and a token bucket. Demonstrate why a shared Redis store matters when an API runs on more than one instance.

### Suggested presentation (about 4 minutes)

1. **0:00–0:35 — Context and objective.** Explain that rate limiting caps request volume to improve availability and fairness. Introduce the three routes and the chosen limits (five requests in a ten-second window / five-token bucket).
2. **0:35–1:20 — Implementation choices.** Show `RateLimitingDemoController` and explain that all routes use the same response shape. The fixed-window endpoint uses ASP.NET Core's built-in limiter; the token-bucket middleware calls the standalone `ITokenBucketStore` abstraction. Mention that partitioning is by client IP in this local demo.
3. **1:20–2:40 — Demonstration.** Start the API and run `python3 ./scripts/test-rate-limiting.py`. Navigate to the token-bucket screen and use **Send token request** to show the live balance; run **Run live lab** to compare accepted/429 counts and recovery graphs. The balance is included in both the token-bucket JSON `remainingTokens` field and the `RateLimit-Remaining` header.
4. **2:40–3:35 — Redis comparison.** Explain that memory is simple but each process has separate state and restarts clear it. If Redis is available, restart the API with `RateLimiting__Store=Redis`, repeat the token-bucket test, and explain that Redis executes token consumption atomically so API instances share the same bucket.
5. **3:35–4:00 — Trade-offs and conclusion.** Fixed windows are simple but can allow a boundary burst; token buckets allow controlled bursts and smooth replenishment. Mention that a production deployment must use a trusted client identity behind proxies and decide how to behave during Redis outages.

### Technical realization map

- `Controllers/RateLimitingDemoController.cs`: comparable API routes and JSON contract.
- `Extensions/RateLimitingServiceCollectionExtensions.cs`: fixed-window policy, configuration validation, and memory/Redis store registration.
- `Middleware/TokenBucketMiddleware.cs`: token consumption, response headers, and `429` behavior.
- `Services/InMemoryTokenBucketStore.cs` and `Services/RedisTokenBucketStore.cs`: independent backing-store implementations.
- `scripts/test-rate-limiting.py`: entry point for the browser lab (`scripts/lab/`) and the `--cli` response-contract/recovery comparison.
- `scripts/test-rate-limiting.sh`: compatibility wrapper that launches the lab.