import { db } from "./db";
import { ApiError } from "./http";

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/**
 * Fixed-window counter stored in PostgreSQL so limits survive serverless instances.
 * The increment is atomic; a stale window is reset on the next request.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const windowMs = windowSeconds * 1000;
  let bucket = await db.rateLimitBucket.upsert({
    where: { key },
    create: { key, windowStart: now, count: 1, expiresAt: new Date(now.getTime() + windowMs) },
    update: { count: { increment: 1 } },
  });

  if (bucket.windowStart.getTime() + windowMs <= now.getTime()) {
    bucket = await db.rateLimitBucket.update({
      where: { key },
      data: { windowStart: now, count: 1, expiresAt: new Date(now.getTime() + windowMs) },
    });
  }

  if (bucket.count > limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.windowStart.getTime() + windowMs - now.getTime()) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function enforceRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  message = "Too many attempts. Please wait and try again.",
): Promise<void> {
  const result = await consumeRateLimit(key, limit, windowSeconds);
  if (!result.allowed) {
    throw new ApiError(429, "rate_limited", `${message} Try again in ${result.retryAfterSeconds} seconds.`);
  }
}
