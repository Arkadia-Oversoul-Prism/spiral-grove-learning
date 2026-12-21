import { describe, expect, it } from "vitest";
import { normalizeEmail, requireText, validateBoolean, validateDisplayName, validatePassword } from "@/lib/validation";

describe("normalizeEmail", () => {
  it("trims and lowercases valid addresses", () => {
    expect(normalizeEmail("  Learner@Example.COM ")).toBe("learner@example.com");
  });

  it.each(["", "not-an-email", "a@b", "a b@example.com", "@example.com"])("rejects %s", (value) => {
    expect(() => normalizeEmail(value)).toThrow();
  });
});

describe("validatePassword", () => {
  it("accepts ten characters or more", () => {
    expect(validatePassword("1234567890")).toBe("1234567890");
  });

  it("rejects short, whitespace-only, and oversized passwords", () => {
    expect(() => validatePassword("short")).toThrow();
    expect(() => validatePassword("          ")).toThrow();
    expect(() => validatePassword("a".repeat(201))).toThrow();
  });
});

describe("validateDisplayName", () => {
  it("collapses whitespace", () => {
    expect(validateDisplayName("  Ada   Okafor ")).toBe("Ada Okafor");
  });

  it("rejects too-short names", () => {
    expect(() => validateDisplayName("A")).toThrow();
  });
});

describe("requireText", () => {
  it("trims text and enforces bounds", () => {
    expect(requireText("  hello  ", "Field", { min: 2, max: 10 })).toBe("hello");
    expect(() => requireText("x", "Field", { min: 2 })).toThrow();
    expect(() => requireText("x".repeat(11), "Field", { max: 10 })).toThrow();
    expect(() => requireText(42, "Field")).toThrow();
  });
});

describe("validateBoolean", () => {
  it("accepts booleans only", () => {
    expect(validateBoolean(true, "Flag")).toBe(true);
    expect(() => validateBoolean("true", "Flag")).toThrow();
  });
});
