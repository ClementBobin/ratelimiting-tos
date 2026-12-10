using System.Text.Json.Serialization;

namespace TOS.RateLimiting.Models;

public sealed record DemoResponse(string Mode, string Message, DateTimeOffset Timestamp)
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? RemainingTokens { get; init; }
}