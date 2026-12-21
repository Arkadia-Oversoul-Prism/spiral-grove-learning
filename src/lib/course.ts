export const foundingCourse = {
  slug: "ai-for-everyday-work",
  code: "SG-MINI-001",
  title: "AI for Everyday Work",
  subtitle: "From rough input to finished output",
  description: "Learn a repeatable way to use AI for useful everyday work: give it the right context, build a first draft, challenge weak output, and finish the work with your own judgement.",
  priceNaira: 3000,
  accessDays: 30,
  estimatedMinutes: 90,
  audience: "Students, job seekers, entrepreneurs, professionals, creators, and curious beginners.",
  lessons: [
    { number: 1, title: "Understand the work", duration: "10 min" },
    { number: 2, title: "Give AI useful information", duration: "15 min" },
    { number: 3, title: "Build your first draft", duration: "15 min" },
    { number: 4, title: "Review, challenge and improve", duration: "20 min" },
    { number: 5, title: "Finish and use the work", duration: "15 min" }
  ],
  method: [
    { letter: "G", word: "Goal", detail: "State the result you need." },
    { letter: "R", word: "Relevant context", detail: "Give the background that changes the answer." },
    { letter: "O", word: "Output", detail: "Specify format, audience, and constraints." },
    { letter: "V", word: "Verify", detail: "Check facts, gaps, and unsupported claims." },
    { letter: "E", word: "Edit and execute", detail: "Apply your judgement and finish the work." }
  ]
} as const;