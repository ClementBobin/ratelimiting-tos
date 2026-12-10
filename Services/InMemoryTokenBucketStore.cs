using System.Collections.Concurrent;
using Microsoft.Extensions.Options;
using TOS.RateLimiting.Configuration;
using TOS.RateLimiting.Models;

namespace TOS.RateLimiting.Services;

public sealed class InMemoryTokenBucketStore : ITokenBucketStore
{
    private readonly ConcurrentDictionary<string, Bucket> _buckets = new();
    private readonly int _tokenLimit;
    private readonly double _tokensPerSecond;

    public InMemoryTokenBucketStore(IOptions<RateLimitingOptions> options)
    {
        var value = options.Value;
        _tokenLimit = value.TokenLimit;
        _tokensPerSecond = (double)value.TokensPerPeriod / value.ReplenishmentPeriodSeconds;
    }

    public Task<RateLimitDecision> TryConsumeAsync(string key, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        var now = DateTimeOffset.UtcNow;
        var bucket = _buckets.GetOrAdd(key, _ => new Bucket(_tokenLimit, now));
        RateLimitDecision decision;

        lock (bucket)
        {
            var elapsedSeconds = Math.Max(0, (now - bucket.LastUpdated).TotalSeconds);
            bucket.Tokens = Math.Min(_tokenLimit, bucket.Tokens + elapsedSeconds * _tokensPerSecond);
            bucket.LastUpdated = now;

            if (bucket.Tokens >= 1)
            {
                bucket.Tokens--;
                decision = new RateLimitDecision(true, bucket.Tokens, TimeSpan.Zero);
            }
            else
            {
                decision = new RateLimitDecision(
                    false,
                    bucket.Tokens,
                    TimeSpan.FromSeconds((1 - bucket.Tokens) / _tokensPerSecond));
            }
        }

        return Task.FromResult(decision);
    }

    private sealed class Bucket(double tokens, DateTimeOffset lastUpdated)
    {
        public double Tokens { get; set; } = tokens;

        public DateTimeOffset LastUpdated { get; set; } = lastUpdated;
    }
}