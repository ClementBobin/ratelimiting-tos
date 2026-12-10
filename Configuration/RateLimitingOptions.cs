namespace TOS.RateLimiting.Configuration;

public sealed class RateLimitingOptions
{
    public const string SectionName = "RateLimiting";

    public string Store { get; set; } = "Memory";

    public int FixedWindowPermitLimit { get; set; } = 5;

    public int FixedWindowSeconds { get; set; } = 10;

    public int TokenLimit { get; set; } = 5;

    public int TokensPerPeriod { get; set; } = 5;

    public int ReplenishmentPeriodSeconds { get; set; } = 10;
}