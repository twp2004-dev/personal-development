/**
 * 单实例内存限流器：用于登录暴破防护与评论反垃圾。
 * 多实例生产部署时应替换为 Redis / Upstash 等共享存储（见 DEPLOYMENT.md）。
 */
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

function prune(now: number) {
  if (buckets.size < MAX_KEYS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size >= MAX_KEYS) {
    const oldest = buckets.keys().next().value;
    if (oldest) buckets.delete(oldest);
  }
}

export type RateResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

export function peekRetryAfter(key: string, limit: number, windowMs: number, now = Date.now()): number {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) return 0;
  if (bucket.count < limit) return 0;
  return Math.ceil((bucket.resetAt - now) / 1000);
}

export function consumeRateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateResult {
  prune(now);
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  bucket.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - bucket.count) };
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** 仅供单元测试使用。 */
export function clearRateLimits() {
  buckets.clear();
}
