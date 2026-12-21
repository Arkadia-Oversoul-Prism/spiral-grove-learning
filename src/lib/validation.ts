import { ApiError } from "./http";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new ApiError(400, "validation_error", "Enter your email address.");
  }
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new ApiError(400, "validation_error", "Enter a valid email address.");
  }
  return email;
}

export function validatePassword(value: unknown): string {
  if (typeof value !== "string") {
    throw new ApiError(400, "validation_error", "Enter a password.");
  }
  if (value.length < 10) {
    throw new ApiError(400, "validation_error", "Use at least 10 characters for your password.");
  }
  if (value.length > 200) {
    throw new ApiError(400, "validation_error", "Your password is too long.");
  }
  if (!value.trim()) {
    throw new ApiError(400, "validation_error", "Your password cannot be only spaces.");
  }
  return value;
}

export function validateDisplayName(value: unknown): string {
  if (typeof value !== "string") {
    throw new ApiError(400, "validation_error", "Enter your name.");
  }
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) {
    throw new ApiError(400, "validation_error", "Your name must be between 2 and 80 characters.");
  }
  return name;
}

export function requireText(
  value: unknown,
  field: string,
  options: { min?: number; max?: number } = {},
): string {
  if (typeof value !== "string") {
    throw new ApiError(400, "validation_error", `${field} is required.`);
  }
  const text = value.trim();
  if (options.min !== undefined && text.length < options.min) {
    throw new ApiError(400, "validation_error", `${field} needs at least ${options.min} characters.`);
  }
  if (options.max !== undefined && text.length > options.max) {
    throw new ApiError(400, "validation_error", `${field} must be ${options.max} characters or fewer.`);
  }
  return text;
}

export function optionalText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") {
    throw new ApiError(400, "validation_error", `${field} must be text.`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new ApiError(400, "validation_error", `${field} must be ${max} characters or fewer.`);
  }
  return text || null;
}

export function validateBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") {
    throw new ApiError(400, "validation_error", `${field} must be true or false.`);
  }
  return value;
}
