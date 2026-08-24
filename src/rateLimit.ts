export interface RateLimitEnv {
  RATE_LIMIT_KV?: KVNamespace;
}

/**
 * Very small fixed-window rate limiter. Keys on a caller identifier
 * (e.g. ticket requester email, or IP) and a per-minute window.
 * Backed by Workers KV so it holds up across requests/instances;
 * degrades to "always allow" if no KV binding is configured, so the
 * demo runs without extra setup.
 */
export async function checkRateLimit(
  env: RateLimitEnv,
  key: string,
  limitPerMinute = 20
): Promise<{ allowed: boolean; remaining: number }> {
  if (!env.RATE_LIMIT_KV) {
    return { allowed: true, remaining: limitPerMinute };
  }

  const windowKey = `ratelimit:${key}:${Math.floor(Date.now() / 60_000)}`;
  const current = parseInt((await env.RATE_LIMIT_KV.get(windowKey)) ?? "0", 10);

  if (current >= limitPerMinute) {
    return { allowed: false, remaining: 0 };
  }

  await env.RATE_LIMIT_KV.put(windowKey, String(current + 1), { expirationTtl: 90 });
  return { allowed: true, remaining: limitPerMinute - current - 1 };
}
