using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using TOS.RateLimiting.Extensions;
using TOS.RateLimiting.Models;

namespace TOS.RateLimiting.Controllers;

/// <summary>Comparable API endpoints for the rate-limiting demonstration.</summary>
[ApiController]
[Route("api/demo")]
[Produces("application/json")]
public sealed class RateLimitingDemoController : ControllerBase
{
    /// <summary>Returns a successful response without applying a rate limit.</summary>
    [HttpGet("unlimited")]
    [ProducesResponseType<DemoResponse>(StatusCodes.Status200OK)]
    public ActionResult<DemoResponse> Unlimited() => Ok(CreateResponse("unlimited"));

    /// <summary>Returns a response protected by a fixed-window rate limit.</summary>
    [HttpGet("fixed-window")]
    [EnableRateLimiting(RateLimitPolicies.FixedWindow)]
    [ProducesResponseType<DemoResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<RateLimitErrorResponse>(StatusCodes.Status429TooManyRequests)]
    public ActionResult<DemoResponse> FixedWindow() => Ok(CreateResponse("fixed-window"));

    /// <summary>Returns a response protected by an in-memory or Redis token bucket.</summary>
    [HttpGet("token-bucket")]
    [ProducesResponseType<DemoResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<RateLimitErrorResponse>(StatusCodes.Status429TooManyRequests)]
    public ActionResult<DemoResponse> TokenBucket()
    {
        var response = CreateResponse("token-bucket");
        if (int.TryParse(Response.Headers["RateLimit-Remaining"], NumberStyles.None,
                CultureInfo.InvariantCulture, out var remainingTokens))
        {
            response = response with { RemainingTokens = remainingTokens };
        }

        return Ok(response);
    }

    private static DemoResponse CreateResponse(string mode) =>
        new(mode, "Request accepted.", DateTimeOffset.UtcNow);
}