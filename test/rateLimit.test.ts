import { describe, expect, it } from "vitest";
import { checkRateLimit } from "../src/rateLimit";

describe("checkRateLimit", () => {
  it("allows requests when no KV binding is configured (demo mode)", async () => {
    const result = await checkRateLimit({}, "someone@example.com");
    expect(result.allowed).toBe(true);
  });

  it("respects an in-memory fake KV and blocks once the limit is hit", async () => {
    const store = new Map<string, string>();
    const fakeKv = {
      get: async (key: string) => store.get(key) ?? null,
      put: async (key: string, value: string) => {
        store.set(key, value);
      },
    } as any;

    const env = { RATE_LIMIT_KV: fakeKv };
    const limit = 2;

    const first = await checkRateLimit(env, "user@example.com", limit);
    const second = await checkRateLimit(env, "user@example.com", limit);
    const third = await checkRateLimit(env, "user@example.com", limit);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
  });
});
