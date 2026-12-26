import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyPaystackWebhook } from "@/lib/paystack";

const rawBody = JSON.stringify({
  event: "charge.success",
  data: { reference: "sg_test_reference" },
});

function digest(secret: string, value: string): string {
  return createHmac("sha512", secret).update(value).digest("hex");
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Paystack webhook signature verification", () => {
  it("accepts a valid timestamped signature using the webhook signing secret", () => {
    const secret = "whsec_test_signing_secret";
    const timestamp = "1798243200";
    vi.stubEnv("PAYSTACK_WEBHOOK_SECRET", secret);
    vi.spyOn(Date, "now").mockReturnValue(Number(timestamp) * 1000);
    const signature = `t=${timestamp},v1=whk_test:${digest(secret, `${timestamp}.${rawBody}`)}`;

    expect(verifyPaystackWebhook(rawBody, signature)).toBe(true);
  });

  it("rejects a timestamped signature outside the five-minute replay window", () => {
    const secret = "whsec_test_signing_secret";
    const timestamp = "1798240000";
    vi.stubEnv("PAYSTACK_WEBHOOK_SECRET", secret);
    vi.spyOn(Date, "now").mockReturnValue(1798243200 * 1000);
    const signature = `t=${timestamp},v1=whk_test:${digest(secret, `${timestamp}.${rawBody}`)}`;

    expect(verifyPaystackWebhook(rawBody, signature)).toBe(false);
  });

  it("rejects a tampered payload even when the header has a valid shape", () => {
    const secret = "whsec_test_signing_secret";
    const timestamp = "1798243200";
    vi.stubEnv("PAYSTACK_WEBHOOK_SECRET", secret);
    vi.spyOn(Date, "now").mockReturnValue(Number(timestamp) * 1000);
    const signature = `t=${timestamp},v1=whk_test:${digest(secret, `${timestamp}.${rawBody}`)}`;

    expect(verifyPaystackWebhook(`${rawBody} `, signature)).toBe(false);
  });

  it("supports the legacy raw-body signature only with the API secret", () => {
    const secret = "sk_test_legacy_secret";
    vi.stubEnv("PAYSTACK_SECRET_KEY", secret);
    const signature = digest(secret, rawBody);

    expect(verifyPaystackWebhook(rawBody, signature)).toBe(true);
    expect(verifyPaystackWebhook(`${rawBody} `, signature)).toBe(false);
  });

  it("rejects missing, malformed, or unsigned modern headers", () => {
    vi.stubEnv("PAYSTACK_WEBHOOK_SECRET", "whsec_test_signing_secret");

    expect(verifyPaystackWebhook(rawBody, null)).toBe(false);
    expect(verifyPaystackWebhook(rawBody, "t=not-a-time,v1=whk_test:invalid")).toBe(false);
  });
});
