import { afterEach, describe, expect, it } from "vitest";
import { clearRateLimits, consumeRateLimit, peekRetryAfter, resetRateLimit } from "@/lib/rate-limit";
afterEach(() => clearRateLimits());
describe("rate limiter", () => {
  it("allows up to the limit then blocks", () => {
    const start = 1000000;
    expect(consumeRateLimit("login:a@b.com", 3, 60000, start)).toEqual({ allowed: true, remaining: 2 });
    expect(consumeRateLimit("login:a@b.com", 3, 60000, start + 10)).toEqual({ allowed: true, remaining: 1 });
    expect(consumeRateLimit("login:a@b.com", 3, 60000, start + 20)).toEqual({ allowed: true, remaining: 0 });
    expect(consumeRateLimit("login:a@b.com", 3, 60000, start + 30)).toEqual({ allowed: false, retryAfterSeconds: 60 });
    expect(peekRetryAfter("login:a@b.com", 3, 60000, start + 30)).toBe(60);
  });
  it("resets after window and isolates buckets", () => {
    const start = 2000000;
    consumeRateLimit("k1", 1, 1000, start);
    expect(consumeRateLimit("k1", 1, 1000, start + 500).allowed).toBe(false);
    expect(consumeRateLimit("k2", 1, 1000, start + 500).allowed).toBe(true);
    expect(consumeRateLimit("k1", 1, 1000, start + 1001).allowed).toBe(true);
    expect(peekRetryAfter("unknown", 1, 1000, start)).toBe(0);
  });
  it("supports explicit reset", () => {
    consumeRateLimit("k", 1, 60000);
    expect(consumeRateLimit("k", 1, 60000).allowed).toBe(false);
    resetRateLimit("k");
    expect(consumeRateLimit("k", 1, 60000).allowed).toBe(true);
  });
});
