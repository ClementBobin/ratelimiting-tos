using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using StackExchange.Redis;
using TOS.RateLimiting.Configuration;
using TOS.RateLimiting.Models;
using TOS.RateLimiting.Services;

namespace TOS.RateLimiting.Extensions;

public static class RateLimitingServiceCollectionExtensions
{
    public static IServiceCollection AddDemoRateLimiting(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddOptions<RateLimitingOptions>()
            .Bind(configuration.GetSection(RateLimitingOptions.SectionName))
            .Validate(options => options.Store.Equals("Memory", StringComparison.OrdinalIgnoreCase) ||
                                 options.Store.Equals("Redis", StringComparison.OrdinalIgnoreCase),
                "RateLimiting:Store must be either Memory or Redis.")
            .Validate(options => options.TokenLimit > 0, "RateLimiting:TokenLimit must be greater than zero.")
            .Validate(options => options.TokensPerPeriod > 0,
                "RateLimiting:TokensPerPeriod must be greater than zero.")
            .Validate(options => options.ReplenishmentPeriodSeconds > 0,
                "RateLimiting:ReplenishmentPeriodSeconds must be greater than zero.")
            .Validate(options => options.FixedWindowPermitLimit > 0,
                "RateLimiting:FixedWindowPermitLimit must be greater than zero.")
            .Validate(options => options.FixedWindowSeconds > 0,
                "RateLimiting:FixedWindowSeconds must be greater than zero.")
            .ValidateOnStart();

        var rateLimitOptions = configuration.GetSection(RateLimitingOptions.SectionName)
            .Get<RateLimitingOptions>() ?? new RateLimitingOptions();

        if (rateLimitOptions.Store.Equals("Memory", StringComparison.OrdinalIgnoreCase))
        {
            services.AddSingleton<ITokenBucketStore, InMemoryTokenBucketStore>();
        }
        else if (rateLimitOptions.Store.Equals("Redis", StringComparison.OrdinalIgnoreCase))
        {
            services.AddOptions<RedisOptions>()
                .Bind(configuration.GetSection(RedisOptions.SectionName))
                .Validate(options => !string.IsNullOrWhiteSpace(options.ConnectionString),
                    "Redis:ConnectionString must be set.")
                .ValidateOnStart();

            services.AddSingleton<IConnectionMultiplexer>(serviceProvider =>
            {
                var options = serviceProvider.GetRequiredService<IOptions<RedisOptions>>().Value;
                var redisConfiguration = ConfigurationOptions.Parse(options.ConnectionString);
                redisConfiguration.AbortOnConnectFail = false;
                redisConfiguration.ConnectTimeout = options.ConnectTimeoutMs;
                return ConnectionMultiplexer.Connect(redisConfiguration);
            });
            services.AddSingleton<ITokenBucketStore, RedisTokenBucketStore>();
        }
        else
        {
            throw new InvalidOperationException("RateLimiting:Store must be either Memory or Redis.");
        }

        services.AddRateLimiter(options =>
        {
            options.AddPolicy(RateLimitPolicies.FixedWindow, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = rateLimitOptions.FixedWindowPermitLimit,
                        Window = TimeSpan.FromSeconds(rateLimitOptions.FixedWindowSeconds),
                        QueueLimit = 0,
                        AutoReplenishment = true,
                    }));

            options.OnRejected = async (rejection, cancellationToken) =>
            {
                var retryAfterSeconds = Math.Max(1, rateLimitOptions.FixedWindowSeconds);
                rejection.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                rejection.HttpContext.Response.Headers.RetryAfter =
                    retryAfterSeconds.ToString(CultureInfo.InvariantCulture);
                await rejection.HttpContext.Response.WriteAsJsonAsync(
                    new RateLimitErrorResponse("Rate limit exceeded.", retryAfterSeconds), cancellationToken);
            };
        });

        return services;
    }
}