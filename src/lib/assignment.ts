export type RubricKey = "task" | "context" | "draft" | "review" | "final";

export type RubricCriterion = {
  key: RubricKey;
  label: string;
  weight: number;
  description: string;
};

export const PASS_MARK = 70;

export const rubric: RubricCriterion[] = [
  {
    key: "task",
    label: "Task definition",
    weight: 20,
    description: "The learner names a real deliverable, audience, purpose, and boundary.",
  },
  {
    key: "context",
    label: "Context and instructions",
    weight: 20,
    description: "Relevant facts, constraints, and examples are supplied to guide the work.",
  },
  {
    key: "draft",
    label: "First draft",
    weight: 20,
    description: "A complete first draft exists and responds to the brief.",
  },
  {
    key: "review",
    label: "Critical review and correction",
    weight: 25,
    description: "Weaknesses are identified and concrete corrections are made.",
  },
  {
    key: "final",
    label: "Final quality and reflection",
    weight: 15,
    description: "The final work is usable and the reflection shows what was learned.",
  },
];

export const assignmentFields = [
  {
    key: "taskBrief",
    label: "The task or problem you chose",
    help: "What are you producing, for whom, and why? Include the audience and the result you wanted.",
    placeholder: "I needed to write a 150-word reply to a customer who asked about delivery to Ibadan...",
    minLength: 30,
    maxLength: 2000,
  },
  {
    key: "contextSupplied",
    label: "Relevant context you supplied to AI",
    help: "The facts, constraints, audience details, and examples you gave. Do not include private data.",
    placeholder: "Our business delivers within Lagos only. The customer is polite but disappointed...",
    minLength: 40,
    maxLength: 5000,
  },
  {
    key: "firstDraft",
    label: "Your first draft",
    help: "Paste the draft the AI produced, before your corrections.",
    placeholder: "Dear customer, thank you for reaching out...",
    minLength: 80,
    maxLength: 12000,
  },
  {
    key: "reviewNotes",
    label: "Your review and corrections",
    help: "What was weak or wrong, what you checked, and what you changed.",
    placeholder: "The draft invented a delivery date. I removed it and checked our actual policy...",
    minLength: 40,
    maxLength: 5000,
  },
  {
    key: "finalWork",
    label: "Your final work",
    help: "The finished version you would actually send, submit, or publish.",
    placeholder: "Hello Amina, thank you for asking about delivery to Ibadan...",
    minLength: 80,
    maxLength: 12000,
  },
  {
    key: "reflection",
    label: "Reflection",
    help: "What you learned and how you will use the GROVE method next.",
    placeholder: "I learned that the first draft guessed at our delivery policy...",
    minLength: 40,
    maxLength: 3000,
  },
] as const;

export type AssignmentFieldKey = (typeof assignmentFields)[number]["key"];

export type RubricScores = Record<RubricKey, number>;

export function totalScore(scores: RubricScores): number {
  return rubric.reduce((sum, criterion) => sum + scores[criterion.key], 0);
}

export function validateScores(input: Record<string, unknown>): { scores: RubricScores } | { error: string } {
  const scores = {} as RubricScores;
  for (const criterion of rubric) {
    const value = input[criterion.key];
    if (typeof value !== "number" || !Number.isInteger(value)) {
      return { error: `${criterion.label} must be a whole number.` };
    }
    if (value < 0 || value > criterion.weight) {
      return { error: `${criterion.label} must be between 0 and ${criterion.weight}.` };
    }
    scores[criterion.key] = value;
  }
  return { scores };
}

export function statusForScore(score: number, passMark: number = PASS_MARK): "PASSED" | "REVISION_REQUIRED" {
  return score >= passMark ? "PASSED" : "REVISION_REQUIRED";
}

export const submissionStatusLabels: Record<string, string> = {
  SUBMITTED: "Submitted - awaiting review",
  REVIEWED: "Reviewed",
  REVISION_REQUIRED: "Needs improvement",
  PASSED: "Passed",
};
