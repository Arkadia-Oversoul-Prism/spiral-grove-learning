import { describe, expect, it } from "vitest";
import {
  accessReason,
  calculateAccessExpiry,
  canAccessCourse,
  summarizeProgress,
} from "@/lib/entitlements";

const now = new Date("2026-01-15T12:00:00.000Z");

function enrolment(overrides: Partial<Parameters<typeof canAccessCourse>[0]> = {}) {
  return {
    status: "ACTIVE" as const,
    startsAt: new Date("2026-01-01T00:00:00.000Z"),
    expiresAt: new Date("2026-02-01T00:00:00.000Z"),
    ...overrides,
  };
}

describe("canAccessCourse", () => {
  it("allows an active, unexpired enrolment", () => {
    expect(canAccessCourse(enrolment(), now)).toBe(true);
  });

  it("allows an active enrolment with no expiry", () => {
    expect(canAccessCourse(enrolment({ expiresAt: null }), now)).toBe(true);
  });

  it("denies an enrolment that has not started", () => {
    expect(canAccessCourse(enrolment({ startsAt: new Date("2026-02-01T00:00:00.000Z") }), now)).toBe(false);
  });

  it("denies an expired enrolment even when status is ACTIVE", () => {
    expect(canAccessCourse(enrolment({ expiresAt: new Date("2026-01-15T11:59:59.000Z") }), now)).toBe(false);
  });

  it.each(["PENDING", "SUSPENDED", "EXPIRED", "COMPLETED"] as const)("denies status %s", (status) => {
    expect(canAccessCourse(enrolment({ status }), now)).toBe(false);
  });
});

describe("accessReason", () => {
  it("distinguishes missing, pending, expired, and active enrolments", () => {
    expect(accessReason(null, now)).toBe("NO_ENROLMENT");
    expect(accessReason(enrolment({ status: "PENDING" }), now)).toBe("PENDING");
    expect(accessReason(enrolment({ expiresAt: new Date("2026-01-10T00:00:00.000Z") }), now)).toBe("EXPIRED");
    expect(accessReason(enrolment(), now)).toBe("OK");
  });
});

describe("calculateAccessExpiry", () => {
  it("adds the access window in days", () => {
    const start = new Date("2026-01-01T00:00:00.000Z");
    expect(calculateAccessExpiry(start, 30).toISOString()).toBe("2026-01-31T00:00:00.000Z");
  });

  it("rejects invalid access windows", () => {
    expect(() => calculateAccessExpiry(new Date(), 0)).toThrow();
    expect(() => calculateAccessExpiry(new Date(), 1.5)).toThrow();
  });
});

describe("summarizeProgress", () => {
  const lessons = [
    { id: "a", position: 1 },
    { id: "b", position: 2 },
    { id: "c", position: 3 },
  ];

  it("reports zero progress with the first lesson next", () => {
    const result = summarizeProgress(lessons, []);
    expect(result).toMatchObject({ completed: 0, total: 3, percent: 0, nextLessonId: "a", allComplete: false });
  });

  it("reports partial progress and the next unfinished lesson", () => {
    const result = summarizeProgress(lessons, [{ lessonId: "a", completedAt: new Date() }]);
    expect(result).toMatchObject({ completed: 1, percent: 33, nextLessonId: "b", allComplete: false });
  });

  it("ignores progress rows that are not completed", () => {
    const result = summarizeProgress(lessons, [{ lessonId: "a", completedAt: null }]);
    expect(result.completed).toBe(0);
    expect(result.completedIds.has("a")).toBe(false);
  });

  it("reports completion", () => {
    const result = summarizeProgress(lessons, lessons.map((lesson) => ({ lessonId: lesson.id, completedAt: new Date() })));
    expect(result).toMatchObject({ completed: 3, percent: 100, nextLessonId: null, allComplete: true });
  });

  it("handles an empty course without dividing by zero", () => {
    expect(summarizeProgress([], [])).toMatchObject({ completed: 0, total: 0, percent: 0, allComplete: false });
  });
});
