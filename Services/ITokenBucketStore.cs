using TOS.RateLimiting.Models;

namespace TOS.RateLimiting.Services;

public interface ITokenBucketStore
{
    Task<RateLimitDecision> TryConsumeAsync(string key, CancellationToken cancellationToken = default);
}