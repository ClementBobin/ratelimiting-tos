using System.Text.Json.Serialization;

namespace TOS.RateLimiting.Models;

public sealed record RateLimitErrorResponse(string Error, int RetryAfterSeconds)
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? RemainingTokens { get; init; }
}