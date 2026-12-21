import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password hashing", () => {
  it("produces a scrypt hash that does not contain the password", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain("correct horse");
    expect(hash.split("$")).toHaveLength(6);
  });

  it("verifies the correct password", async () => {
    const hash = await hashPassword("a-long-enough-password");
    await expect(verifyPassword("a-long-enough-password", hash)).resolves.toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("a-long-enough-password");
    await expect(verifyPassword("a-long-enough-passwerd", hash)).resolves.toBe(false);
  });

  it("uses a fresh salt for every hash", async () => {
    const first = await hashPassword("same-password-twice");
    const second = await hashPassword("same-password-twice");
    expect(first).not.toBe(second);
  });

  it("rejects missing and malformed hashes without throwing", async () => {
    await expect(verifyPassword("anything", null)).resolves.toBe(false);
    await expect(verifyPassword("anything", "not-a-hash")).resolves.toBe(false);
    await expect(verifyPassword("anything", "scrypt$1$2$3$4")).resolves.toBe(false);
  });
});
