import { describe, expect, it } from "vitest";
import { PASS_MARK, rubric, statusForScore, totalScore, validateScores } from "@/lib/assignment";

describe("rubric", () => {
  it("weights sum to 100", () => {
    expect(rubric.reduce((sum, criterion) => sum + criterion.weight, 0)).toBe(100);
  });

  it("uses the published weights", () => {
    expect(rubric.map((criterion) => [criterion.key, criterion.weight])).toEqual([
      ["task", 20],
      ["context", 20],
      ["draft", 20],
      ["review", 25],
      ["final", 15],
    ]);
  });
});

describe("totalScore", () => {
  it("sums the five criteria", () => {
    expect(totalScore({ task: 20, context: 20, draft: 20, review: 25, final: 15 })).toBe(100);
    expect(totalScore({ task: 10, context: 10, draft: 10, review: 10, final: 10 })).toBe(50);
  });
});

describe("validateScores", () => {
  it("accepts whole numbers within each weight", () => {
    const result = validateScores({ task: 20, context: 0, draft: 12, review: 25, final: 15 });
    expect("scores" in result && result.scores.review).toBe(25);
  });

  it("rejects negative, oversized, fractional, and missing scores", () => {
    expect(validateScores({ task: -1, context: 0, draft: 0, review: 0, final: 0 })).toHaveProperty("error");
    expect(validateScores({ task: 21, context: 0, draft: 0, review: 0, final: 0 })).toHaveProperty("error");
    expect(validateScores({ task: 10.5, context: 0, draft: 0, review: 0, final: 0 })).toHaveProperty("error");
    expect(validateScores({ task: 10, context: 0, draft: 0, review: 0 })).toHaveProperty("error");
  });
});

describe("statusForScore", () => {
  it("passes at or above the pass mark", () => {
    expect(statusForScore(PASS_MARK)).toBe("PASSED");
    expect(statusForScore(100)).toBe("PASSED");
  });

  it("requires revision below the pass mark", () => {
    expect(statusForScore(PASS_MARK - 1)).toBe("REVISION_REQUIRED");
    expect(statusForScore(0)).toBe("REVISION_REQUIRED");
  });
});
