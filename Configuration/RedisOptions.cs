namespace TOS.RateLimiting.Configuration;

public sealed class RedisOptions
{
    public const string SectionName = "Redis";

    public string ConnectionString { get; set; } = "localhost:6379";

    public string KeyPrefix { get; set; } = "tos-demo:";

    public int Database { get; set; } = -1;

    public int ConnectTimeoutMs { get; set; } = 5000;
}