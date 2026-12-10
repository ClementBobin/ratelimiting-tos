using System.Globalization;
using Microsoft.Extensions.Options;
using StackExchange.Redis;
using TOS.RateLimiting.Configuration;
using TOS.RateLimiting.Models;

namespace TOS.RateLimiting.Services;

public sealed class RedisTokenBucketStore : ITokenBucketStore
{
    private const string ConsumeTokenBucketScript = """
        local state = redis.call('HMGET', KEYS[1], 'tokens', 'updated')
        local nowParts = redis.call('TIME')
        local now = tonumber(nowParts[1]) * 1000 + math.floor(tonumber(nowParts[2]) / 1000)
        local capacity = tonumber(ARGV[1])
        local refillRate = tonumber(ARGV[2])
        local tokens = tonumber(state[1])
        local updated = tonumber(state[2])

        if tokens == nil then
            tokens = capacity
            updated = now
        end

        tokens = math.min(capacity, tokens + math.max(0, now - updated) * refillRate / 1000)
        local allowed = 0
        local retryMilliseconds = 0
        if tokens >= 1 then
            tokens = tokens - 1
            allowed = 1
        else
            retryMilliseconds = math.ceil((1 - tokens) / refillRate * 1000)
        end

        redis.call('HSET', KEYS[1], 'tokens', tokens, 'updated', now)
        redis.call('PEXPIRE', KEYS[1], ARGV[3])
        return {allowed, math.floor(tokens), retryMilliseconds}
        """;

    private readonly IDatabase _database;
    private readonly RedisOptions _redisOptions;
    private readonly RateLimitingOptions _rateLimitOptions;
    private readonly double _tokensPerSecond;
    private readonly long _keyExpiryMilliseconds;

    public RedisTokenBucketStore(
        IConnectionMultiplexer connection,
        IOptions<RedisOptions> redisOptions,
        IOptions<RateLimitingOptions> rateLimitOptions)
    {
        _redisOptions = redisOptions.Value;
        _rateLimitOptions = rateLimitOptions.Value;
        _database = connection.GetDatabase(_redisOptions.Database);
        _tokensPerSecond = (double)_rateLimitOptions.TokensPerPeriod /
                           _rateLimitOptions.ReplenishmentPeriodSeconds;
        _keyExpiryMilliseconds = Math.Max(1000,
            (long)Math.Ceiling(_rateLimitOptions.TokenLimit / _tokensPerSecond * 2000));
    }

    public async Task<RateLimitDecision> TryConsumeAsync(
        string key,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(key);

        var result = (RedisResult[]?)await _database.ScriptEvaluateAsync(
                ConsumeTokenBucketScript,
                new RedisKey[] { $"{_redisOptions.KeyPrefix}rate-limit:{key}" },
                new RedisValue[]
                {
                    _rateLimitOptions.TokenLimit,
                    _tokensPerSecond.ToString(CultureInfo.InvariantCulture),
                    _keyExpiryMilliseconds,
                })
            .WaitAsync(cancellationToken);

        if (result is not { Length: 3 })
        {
            throw new InvalidOperationException("Redis returned an invalid token-bucket result.");
        }

        var allowed = (long)result[0] == 1;
        var remainingTokens = (long)result[1];
        var retryAfter = TimeSpan.FromMilliseconds((long)result[2]);
        return new RateLimitDecision(allowed, remainingTokens, retryAfter);
    }
}