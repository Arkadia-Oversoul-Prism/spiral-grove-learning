export type LessonBlock =
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] }
  | { type: "example"; title: string; body: string }
  | { type: "callout"; title: string; body: string };

export type LessonContent = {
  objective: string;
  blocks: LessonBlock[];
  exercise: { title: string; intro: string; steps: string[] };
  promptBuilder: { title: string; intro: string; template: string; tip: string };
  knowledgeCheck: { question: string; options: string[]; answer: number; explanation: string };
  reflection: string;
  nextStep: string;
};

export type SeedLesson = {
  slug: string;
  title: string;
  summary: string;
  durationMins: number;
  position: number;
  content: LessonContent;
};

export function parseLessonContent(raw: string): LessonContent | null {
  try {
    const parsed = JSON.parse(raw) as Partial<LessonContent>;
    if (
      parsed &&
      typeof parsed.objective === "string" &&
      Array.isArray(parsed.blocks) &&
      parsed.exercise &&
      parsed.promptBuilder &&
      parsed.knowledgeCheck
    ) {
      return parsed as LessonContent;
    }
  } catch {
    return null;
  }
  return null;
}

export const courseLessons: SeedLesson[] = [
  {
    slug: "understand-the-work",
    title: "Understand the work",
    summary: "Turn a vague wish into one clear, finishable task.",
    durationMins: 10,
    position: 1,
    content: {
      objective:
        "By the end of this lesson you can state one real task clearly enough that you, a colleague, or an AI assistant knows exactly what finished work looks like.",
      blocks: [
        {
          type: "paragraph",
          text: "Most disappointing AI results do not start with a bad tool. They start with a rough request. You type something like \"help me write about my business\" and the answer comes back long, generic, and useless. The problem is not the writing. The problem is that the job was never defined.",
        },
        {
          type: "paragraph",
          text: "This course uses one habit from beginning to end: define the work before you ask for help. A defined task names the deliverable, the audience, the purpose, and the boundary. When those four things are clear, everything else becomes easier - your prompt, your review, and your final edit.",
        },
        {
          type: "bullets",
          items: [
            "Deliverable: what physical or digital thing will exist when you finish? A message, a one-page proposal, a CV section, a customer reply, a lesson outline.",
            "Audience: who will read or use it? A hiring manager, a lecturer, a customer, your team, a client.",
            "Purpose: what should happen after they read it? They should invite you for an interview, approve a budget, understand a policy, or buy a product.",
            "Boundary: how long, how formal, by when, and what must not be included?",
          ],
        },
        {
          type: "example",
          title: "Rough request vs defined task",
          body: "Rough: \"Help me write something for my business.\"\n\nDefined: \"Write a 120-word WhatsApp reply to a customer who asked whether we deliver to Ibadan. We deliver within Lagos only. The tone should be warm and honest. Offer to notify them when we expand. End with a question that keeps the conversation open.\"",
        },
        {
          type: "paragraph",
          text: "The second version is not longer because it is fancy. It is longer because it contains decisions. You have already decided what good looks like, so the AI is helping you produce it instead of guessing.",
        },
        {
          type: "callout",
          title: "Pick one real task",
          body: "For the final assignment you will need one real piece of work: a job application message, a CV section, a student assignment outline, a customer response, a product description, a business proposal, a report, or a professional communication. Choose it now. Working on something real is what makes this course useful.",
        },
        {
          type: "paragraph",
          text: "A good first task is small enough to finish in one sitting and important enough that you care about the result. \"A 300-word scholarship motivation letter\" is better than \"my whole application\". \"A reply to this unhappy customer\" is better than \"customer service strategy\".",
        },
      ],
      exercise: {
        title: "Write your task statement",
        intro:
          "Open a note on your phone or paper. Spend five minutes on this. You will reuse it in every later lesson.",
        steps: [
          "Write one sentence: \"I need to produce ______ for ______ so that ______.\"",
          "Add the boundary: length, format, tone, and deadline.",
          "List two things the work must include and one thing it must not include.",
          "Read it aloud. If a friend could not start the work from your sentence, add the missing detail.",
        ],
      },
      promptBuilder: {
        title: "Your first GROVE prompt: G for Goal",
        intro: "Start every AI conversation by stating the goal. Do not ask for the final product yet.",
        template:
          "You are helping me complete one specific piece of work.\n\nGoal: [one sentence describing the deliverable]\nAudience: [who reads it]\nPurpose: [what should happen after they read it]\nLength and format: [e.g. 150 words, WhatsApp message]\nTone: [e.g. warm, direct, professional]\nMust include: [item 1], [item 2]\nMust not include: [item]\n\nBefore writing, ask me up to three questions that would change your answer.",
        tip: "The last line is the most valuable. It turns a one-shot guess into a short conversation and exposes details you forgot to state.",
      },
      knowledgeCheck: {
        question: "Which request gives an AI the best chance of producing usable work?",
        options: [
          "\"Write something nice about my catering business.\"",
          "\"Write a 100-word Instagram caption for a small catering business in Abuja announcing weekend delivery, in a friendly tone, with one clear call to action.\"",
          "\"Give me marketing ideas.\"",
          "\"Write a caption. Make it good.\"",
        ],
        answer: 1,
        explanation:
          "The second option names the deliverable, audience, length, tone, and purpose. The others leave the important decisions to the tool, so the result is a guess.",
      },
      reflection: "What is the one real task you will carry through this course? Write it down in your own words.",
      nextStep: "Next, you will give the AI the context it needs to answer well - the R in GROVE.",
    },
  },
  {
    slug: "give-ai-useful-information",
    title: "Give AI useful information",
    summary: "Supply the facts, audience, and constraints that change the answer.",
    durationMins: 15,
    position: 2,
    content: {
      objective:
        "By the end of this lesson you can assemble a short context pack that gives an AI assistant the facts and constraints it cannot guess.",
      blocks: [
        {
          type: "paragraph",
          text: "An AI assistant does not know your customer, your price, your lecturer's instructions, or the mistake in last year's proposal. If you do not supply that information, it will fill the gap with something that sounds plausible. Plausible is dangerous when the work is real.",
        },
        {
          type: "paragraph",
          text: "Relevant context is not a life story. It is the small set of facts that would change a competent colleague's answer. Think of it as a briefing note you would hand to someone starting the task while you step away.",
        },
        {
          type: "bullets",
          items: [
            "Facts: names, dates, prices, locations, product details, course requirements, deadlines.",
            "Audience: who they are, what they already know, what they care about, and what they will do with the work.",
            "Constraints: word limit, channel, tone, reading level, legal or policy limits, things you cannot say.",
            "Examples: one sample you like and one you dislike, with a sentence explaining why.",
            "Source material: the notes, figures, or policy text the answer must stay faithful to.",
          ],
        },
        {
          type: "example",
          title: "A context pack for a job application",
          body: "Role: Customer Support Officer at a Lagos fintech.\nJob advert asks for: patience, clear written English, and experience with complaints.\nMy experience: two years in a phone accessories shop handling returns and WhatsApp enquiries; I reduced repeat complaints by writing a simple returns guide.\nMy constraint: no university degree yet, so I must lead with experience and evidence.\nTone: confident, plain, not desperate.\nLength: 180 words for the email body.",
        },
        {
          type: "paragraph",
          text: "Notice that the context pack already contains the shape of a strong answer. That is the point. You are not asking the AI to invent your experience. You are asking it to organise what is true.",
        },
        {
          type: "callout",
          title: "Protect private information",
          body: "Never paste passwords, bank details, identity numbers, full home addresses, medical records, or another person's private data into a public AI tool. Share the minimum needed. If a real name is not necessary, use a role label such as \"the customer\" or \"the applicant\".",
        },
        {
          type: "paragraph",
          text: "If your source material is long, give the AI the relevant part and tell it what to ignore. If you are unsure whether a fact is correct, mark it: \"figure to confirm\". This keeps uncertainty visible instead of letting it harden into a confident sentence.",
        },
      ],
      exercise: {
        title: "Build your context pack",
        intro: "Use the task you defined in Lesson 1. Keep this to half a page.",
        steps: [
          "List five facts the AI cannot know without you.",
          "Describe the audience in two sentences: who they are and what they need.",
          "Write three constraints: length, tone, and one thing to avoid.",
          "Add one example of writing you admire in this situation, or describe it in a sentence.",
          "Mark anything you are unsure about with \"to confirm\".",
        ],
      },
      promptBuilder: {
        title: "GROVE prompt: G + R",
        intro:
          "Combine your goal with your context pack. Ask the assistant to reflect the brief back before writing.",
        template:
          "Goal: [deliverable, audience, purpose]\n\nRelevant context:\n- Facts: [list]\n- Audience: [description]\n- Constraints: [length, tone, channel, exclusions]\n- Example to follow: [sample or description]\n- Items to confirm: [uncertain facts]\n\nTask: Summarise this brief in five bullet points and list any information you still need before drafting. Do not write the final text yet.",
        tip: "When the summary is wrong, correct it before drafting. It is much cheaper to fix a misunderstanding at this stage than to rewrite a finished page.",
      },
      knowledgeCheck: {
        question: "Which detail is least useful to include in a context pack for a customer apology message?",
        options: [
          "What went wrong and when",
          "What the business will do to fix it",
          "The full home address of the customer",
          "The tone the business wants to use",
        ],
        answer: 2,
        explanation:
          "A home address is private and unnecessary for the message. The other three details change the content and tone of a useful apology.",
      },
      reflection: "Which fact did you almost leave out of your context pack, and why does it matter?",
      nextStep: "Next, you will turn the brief into a first draft with a clear output specification - the O in GROVE.",
    },
  },
  {
    slug: "build-your-first-draft",
    title: "Build your first draft",
    summary: "Specify the output and produce a draft you can improve.",
    durationMins: 15,
    position: 3,
    content: {
      objective:
        "By the end of this lesson you can specify the output format clearly and produce a first draft that is complete enough to review.",
      blocks: [
        {
          type: "paragraph",
          text: "A first draft is not a final answer. Its job is to put something concrete on the table so you can react to it. The fastest way to get a useful draft is to specify the output before you ask for it: structure, length, format, and level of detail.",
        },
        {
          type: "bullets",
          items: [
            "Structure: email, list, table, script, proposal sections, bullet points.",
            "Length: a word or character limit, or a number of items.",
            "Reading level: plain language for a general audience, or technical language for specialists.",
            "Format: plain text you can paste into WhatsApp, or headings you can paste into a document.",
            "Detail: headline only, or full sentences with evidence.",
          ],
        },
        {
          type: "example",
          title: "Weak vs specific output instruction",
          body: "Weak: \"Write a proposal.\"\n\nSpecific: \"Write a one-page proposal with four sections: the problem, what we will do, the timeline, and the cost. Use short paragraphs. Keep it under 350 words. Put the cost in a small table with three line items. Write for a busy shop owner who has never hired a freelancer.\"",
        },
        {
          type: "paragraph",
          text: "For longer work, ask for an outline first. Review the structure while it is cheap to change. Then ask for one section at a time. This produces better drafts than asking for a long document in one message, and it keeps you in control of the argument.",
        },
        {
          type: "callout",
          title: "Ask for options, not just an answer",
          body: "When the right approach is unclear, request two or three versions with different angles. Choose the strongest, then ask the assistant to develop it. Comparing options is faster than editing a single draft you do not believe in.",
        },
        {
          type: "paragraph",
          text: "Keep your draft visibly a draft. Do not paste it straight into the final channel. Save it where you can edit it, and label it \"draft 1\". The next lesson is about finding what is wrong with it - and there will be something wrong.",
        },
      ],
      exercise: {
        title: "Produce draft one",
        intro: "Use your goal and context pack. Aim for a complete draft, not a perfect one.",
        steps: [
          "Write the output specification: structure, length, format, and reading level.",
          "Ask for an outline first and correct anything missing.",
          "Request the draft one section at a time, or in one message if it is short.",
          "Save the result as draft 1 with the date.",
          "Highlight two sentences you are unsure about. You will test them in Lesson 4.",
        ],
      },
      promptBuilder: {
        title: "GROVE prompt: G + R + O",
        intro: "Add the output specification. Ask for a draft with marked assumptions.",
        template:
          "Goal: [deliverable, audience, purpose]\nRelevant context: [your context pack]\n\nOutput:\n- Structure: [sections or format]\n- Length: [word limit]\n- Reading level: [plain / technical]\n- Format: [plain text / table / headings]\n\nWrite draft 1 now. After the draft, list every assumption you made that I did not confirm, and mark any sentence that needs a fact I have not supplied.",
        tip: "The assumption list is your review checklist. It shows where the draft is guessing, which is exactly where errors hide.",
      },
      knowledgeCheck: {
        question: "What is the best reason to ask for an outline before a long draft?",
        options: [
          "Outlines are shorter, so they use fewer words.",
          "You can correct structure and missing points before spending time on full sentences.",
          "AI cannot write long documents.",
          "An outline is the final deliverable.",
        ],
        answer: 1,
        explanation:
          "Structure is the cheapest thing to fix. Correcting it early prevents a long draft built on the wrong shape.",
      },
      reflection: "Which part of your draft feels weakest, and is the problem the content or the structure?",
      nextStep: "Next, you will challenge the draft, check its claims, and improve it - the V in GROVE.",
    },
  },
  {
    slug: "review-challenge-improve",
    title: "Review, challenge and improve",
    summary: "Check facts, test the argument, and fix what is weak.",
    durationMins: 20,
    position: 4,
    content: {
      objective:
        "By the end of this lesson you can review a draft for accuracy, usefulness, and completeness, and direct a focused revision.",
      blocks: [
        {
          type: "paragraph",
          text: "This is the lesson that separates useful work from polished noise. AI can produce a confident sentence that is simply false. It can invent a statistic, misstate a policy, or describe a service you do not offer. Your job is not to admire the draft. Your job is to test it.",
        },
        {
          type: "paragraph",
          text: "Review in three passes. First accuracy: is every fact, number, name, and quotation correct? Second usefulness: does it do the job for this audience, or is it generic? Third completeness: is anything important missing, and is anything present that should not be?",
        },
        {
          type: "bullets",
          items: [
            "Facts: check every number, date, price, name, and claim against a source you trust.",
            "Commitments: remove promises the business or institution cannot keep.",
            "Tone: read it aloud. Does it sound like a person your audience respects?",
            "Specificity: replace vague phrases such as \"world-class\" or \"cutting-edge\" with evidence.",
            "Completeness: confirm the must-include items from your brief are present.",
            "Safety: remove private data that does not belong in the final channel.",
          ],
        },
        {
          type: "example",
          title: "A challenge that improves the draft",
          body: "Instead of \"make it better\", say: \"Act as a skeptical hiring manager. Identify the three weakest claims in this application message and explain why each is weak. Do not rewrite yet. Then suggest one concrete piece of evidence I could add for each.\"",
        },
        {
          type: "paragraph",
          text: "You can also ask the assistant to argue against its own draft. \"What would a critic say is missing or unsupported?\" This surfaces gaps you may have stopped noticing because the prose sounds smooth.",
        },
        {
          type: "callout",
          title: "The confidence trap",
          body: "Fluent writing feels true. Treat every specific claim as unverified until you check it. If you cannot verify a fact, remove it or state the uncertainty plainly. Never forward a statistic you have not seen in a source you trust.",
        },
        {
          type: "paragraph",
          text: "Write your corrections down. The final assignment asks for your review notes, and a reviewer can see the difference between a draft that was checked and a draft that was only reformatted.",
        },
      ],
      exercise: {
        title: "Run a three-pass review",
        intro: "Work on draft 1 from Lesson 3. Be specific about what you change.",
        steps: [
          "Accuracy pass: highlight every number, name, and factual claim. Verify or remove each one.",
          "Usefulness pass: ask, \"Would this audience do what I want after reading it?\" Fix the weakest paragraph.",
          "Completeness pass: compare the draft with your must-include list.",
          "Ask the AI for a critique of its own draft, then decide which points you accept.",
          "Save draft 2 and write three review notes describing what you changed and why.",
        ],
      },
      promptBuilder: {
        title: "GROVE prompt: V for Verify",
        intro: "Use a critique prompt before asking for a rewrite.",
        template:
          "Here is draft 1:\n[ paste draft ]\n\nReview it as a skeptical [audience role].\n1. List the three weakest or least supported claims and explain why.\n2. List anything missing that my brief requires: [must-include items].\n3. Identify any sentence that sounds generic and could apply to any business or applicant.\n4. Do not rewrite yet. Ask me which issues to fix first.",
        tip: "Separating critique from rewriting keeps you in charge. You decide which criticism is fair before the text changes.",
      },
      knowledgeCheck: {
        question: "The draft says your business has \"over 5,000 satisfied customers\". You are not sure of the number. What should you do?",
        options: [
          "Keep it, because it sounds convincing.",
          "Change it to \"thousands\" and hope it is close.",
          "Verify the figure from your records or remove the claim.",
          "Ask the AI to estimate the number.",
        ],
        answer: 2,
        explanation:
          "Unverified numbers are a credibility risk and can be misleading. Verify from a real source or remove the claim.",
      },
      reflection: "What was the most serious problem you found in your draft, and how did you catch it?",
      nextStep: "Next, you will finish the work, format it for its real channel, and put it to use - the E in GROVE.",
    },
  },
  {
    slug: "finish-and-use-the-work",
    title: "Finish and use the work",
    summary: "Edit with judgement, format for the channel, and deliver.",
    durationMins: 15,
    position: 5,
    content: {
      objective:
        "By the end of this lesson you can turn an improved draft into a finished piece of work that is ready to send, publish, or submit.",
      blocks: [
        {
          type: "paragraph",
          text: "A finished piece of work has three qualities. It is correct. It sounds like you. And it fits the place where it will be used. The last step is not more generating. It is editing with your own judgement and preparing the work for its real destination.",
        },
        {
          type: "bullets",
          items: [
            "Read it aloud and cut anything you would not say.",
            "Add one concrete detail only you could know: a local reference, a real result, a specific example.",
            "Match the channel: a WhatsApp message should be short; a proposal needs headings; a CV section needs plain, scannable lines.",
            "Check names, links, prices, dates, and attachments.",
            "Decide what happens next: send it, submit it, schedule it, or ask for feedback.",
          ],
        },
        {
          type: "example",
          title: "From draft to delivered work",
          body: "Draft line: \"We provide innovative solutions for all your needs.\"\n\nFinished line: \"We repair phones and laptops in Wuse within 24 hours, and we text you before we replace any part.\"\n\nThe second line is shorter, specific, and gives the customer a reason to trust the business.",
        },
        {
          type: "paragraph",
          text: "Keep the prompt that worked. Save your goal, context pack, output specification, and review questions in a note. The next time you have a similar task, you will start from a proven brief instead of a blank page. This is how one finished piece of work becomes a repeatable skill.",
        },
        {
          type: "callout",
          title: "You are accountable for the output",
          body: "If you send it, it is yours. AI assistance does not transfer responsibility. Check the facts, keep private information out, and be honest about what you did and did not verify.",
        },
        {
          type: "paragraph",
          text: "You are now ready for the final assignment. You will submit the task you chose, the context you supplied, your first draft, your review notes, your final work, and a short reflection. A human reviewer will assess it against the rubric. The pass mark is 70 out of 100.",
        },
      ],
      exercise: {
        title: "Finish and deliver one piece of work",
        intro: "Use draft 2 from Lesson 4. This is the version you will submit.",
        steps: [
          "Read the draft aloud and cut one sentence that does not earn its place.",
          "Add one specific, true detail that only you could provide.",
          "Format it for the real channel and check every name, number, and link.",
          "Ask one trusted person for a two-minute reaction, if possible.",
          "Save the final version and write a short note on what you learned and how you will reuse the method.",
        ],
      },
      promptBuilder: {
        title: "GROVE prompt: E for Edit and Execute",
        intro: "Use the assistant as an editor, not an author, for the final pass.",
        template:
          "Here is my near-final version:\n[ paste text ]\n\nDo not change the meaning or add new claims.\n1. Point out sentences that are unclear, repetitive, or too long.\n2. Suggest a shorter version of each without losing specific details.\n3. Check that the tone fits [audience and channel].\n4. List anything that looks like an unverified claim.\nReturn the edited text and a short list of changes.",
        tip: "Tell the editor not to add claims. This prevents a final pass from quietly introducing new facts you have not checked.",
      },
      knowledgeCheck: {
        question: "What makes a piece of work truly finished?",
        options: [
          "It is long and uses impressive words.",
          "It is correct, sounds like you, fits the channel, and has a clear next action.",
          "The AI says it is good.",
          "It has no spelling mistakes.",
        ],
        answer: 1,
        explanation:
          "Correctness, your own voice, channel fit, and a clear next action are what make work usable. Length and polish alone do not.",
      },
      reflection: "How will you reuse the GROVE method in the next month? Name one task you will apply it to.",
      nextStep:
        "Complete the final practical assignment. Submit your task, context, drafts, review notes, final work, and reflection for human review.",
    },
  },
];
