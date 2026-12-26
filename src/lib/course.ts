import { courseLessons } from "./course-content";

export const foundingCourse = {
  slug: "ai-for-everyday-work",
  code: "SG-MINI-001",
  title: "AI for Everyday Work",
  subtitle: "From rough input to finished output",
  description:
    "A practical five-lesson course that teaches you a repeatable way to use AI for real work: define the task, give useful context, build a draft, challenge it, and finish something you can actually use.",
  priceNaira: 3000,
  accessDays: 30,
  estimatedMinutes: 90,
  audience:
    "Students, job seekers, entrepreneurs, professionals, creators, and curious beginners.",
  outcomes: [
    "Turn a vague task into a clear, finishable brief.",
    "Give an AI assistant the context that changes the answer.",
    "Produce a first draft without losing your own judgement.",
    "Check facts, challenge weak output, and correct it.",
    "Finish one real piece of work you can send, submit, or publish.",
  ],
  deliverables: [
    "A job application message or CV section.",
    "A student assignment outline or research brief.",
    "A customer response or product description.",
    "A business proposal or short report.",
    "A content brief or professional communication.",
  ],
  includes: [
    "Five self-paced lessons written for beginners.",
    "The GROVE method: Goal, Relevant context, Output, Verify, Edit and execute.",
    "Prompt templates you can reuse for future tasks.",
    "A guided final assignment with human review against a published rubric.",
    "30 days of access from enrolment activation.",
  ],
  faqs: [
    {
      question: "Do I need any technical background?",
      answer:
        "No. The course assumes you can use a smartphone browser and type. Every lesson explains the idea in plain language and gives you a prompt you can copy and adapt.",
    },
    {
      question: "How much time does it take?",
      answer:
        "About 60 to 90 minutes in total, plus the time you spend on your own final piece of work. You can stop after any lesson and continue later; your progress is saved.",
    },
    {
      question: "What do I need to take part?",
      answer:
        "A smartphone or computer, an internet connection, and one real task you want to complete. You will use a free or existing AI assistant of your choice.",
    },
    {
      question: "How do I get access after paying?",
      answer:
        "Create your learner account, then open your dashboard and choose the ₦3,000 Flutterwave checkout. You will complete payment on Flutterwave's secure hosted page. Your 30-day enrolment activates automatically only after our server verifies the payment. If confirmation is delayed, keep your payment reference and contact support; do not pay again while the transaction is being checked.",
    },
    {
      question: "Is my assignment marked by AI?",
      answer:
        "No. A human reviewer scores your submission against the published rubric and gives written feedback. The pass mark is 70 out of 100. If you do not pass, you can revise and submit again.",
    },
    {
      question: "What happens when my 30 days end?",
      answer:
        "Lesson access closes when the enrolment expires. Your account and submission record remain so you can review your work. A new enrolment can be granted later if you return to the course.",
    },
  ],
  lessons: courseLessons.map((lesson) => ({
    number: lesson.position,
    slug: lesson.slug,
    title: lesson.title,
    summary: lesson.summary,
    duration: `${lesson.durationMins} min`,
  })),
  method: [
    { letter: "G", word: "Goal", detail: "Define the actual task and the finished deliverable." },
    { letter: "R", word: "Relevant context", detail: "Supply the facts and constraints that change the answer." },
    { letter: "O", word: "Output", detail: "Specify the format, audience, and level of detail." },
    { letter: "V", word: "Verify", detail: "Check accuracy, usefulness, and completeness." },
    { letter: "E", word: "Edit and execute", detail: "Apply your judgement and put the work to use." },
  ],
} as const;
