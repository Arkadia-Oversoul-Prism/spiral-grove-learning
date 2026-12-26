import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyFlutterwaveWebhook } from "@/lib/flutterwave";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Flutterwave webhook secret-hash verification", () => {
  it("accepts only an exact configured verif-hash value", () => {
    vi.stubEnv("FLW_SECRET_HASH", "a-long-random-webhook-secret");
    expect(verifyFlutterwaveWebhook("a-long-random-webhook-secret")).toBe(true);
    expect(verifyFlutterwaveWebhook("wrong-secret")).toBe(false);
    expect(verifyFlutterwaveWebhook(null)).toBe(false);
  });

  it("rejects webhooks when no secret hash is configured", () => {
    vi.stubEnv("FLW_SECRET_HASH", "");
    expect(verifyFlutterwaveWebhook("a-long-random-webhook-secret")).toBe(false);
  });
});
