const DEV_SECRET = "development-only-secret-not-for-production";

export function appUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function hasAuthSecret(): boolean {
  const secret = process.env.AUTH_SECRET;
  return Boolean(secret && secret.length >= 16);
}

export function authSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set to at least 16 characters in production.");
  }
  return DEV_SECRET;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
