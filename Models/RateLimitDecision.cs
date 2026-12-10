namespace TOS.RateLimiting.Models;

public sealed record RateLimitDecision(bool Allowed, double RemainingTokens, TimeSpan RetryAfter);