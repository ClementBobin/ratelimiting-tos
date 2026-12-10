using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using TOS.RateLimiting.Configuration;
using TOS.RateLimiting.Models;
using TOS.RateLimiting.Services;

namespace TOS.RateLimiting.Middleware;

public sealed class TokenBucketMiddleware(
    RequestDelegate next,
    ITokenBucketStore store,
    IOptions<RateLimitingOptions> options)
{
    private readonly RateLimitingOptions _options = options.Value;

    public async Task InvokeAsync(HttpContext context)
    {
        if (!context.Request.Path.StartsWithSegments("/api/demo/token-bucket"))
        {
            await next(context);
            return;
        }

        var clientAddress = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var key = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(clientAddress)));
        var decision = await store.TryConsumeAsync(key, context.RequestAborted);

        context.Response.Headers["RateLimit-Limit"] = _options.TokenLimit.ToString(CultureInfo.InvariantCulture);
        context.Response.Headers["RateLimit-Remaining"] =
            Math.Floor(decision.RemainingTokens).ToString(CultureInfo.InvariantCulture);

        if (decision.Allowed)
        {
            await next(context);
            return;
        }

        var retryAfterSeconds = Math.Max(1, (int)Math.Ceiling(decision.RetryAfter.TotalSeconds));
        context.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        context.Response.Headers.RetryAfter = retryAfterSeconds.ToString(CultureInfo.InvariantCulture);
        await context.Response.WriteAsJsonAsync(
            new RateLimitErrorResponse("Token bucket is empty.", retryAfterSeconds)
            {
                RemainingTokens = (int)Math.Floor(decision.RemainingTokens),
            }, context.RequestAborted);
    }
}