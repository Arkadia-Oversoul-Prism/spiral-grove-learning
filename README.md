# Spiral Grove Living University

Mobile-first learning platform for practical, affordable cohort and self-paced learning.

## Current product

**SG-MINI-001 — AI for Everyday Work: From Rough Input to Finished Output**

- Founding price: ₦3,000
- Access period: 30 days
- Learning time: approximately 60–90 minutes
- Five practical lessons
- GROVE method: Goal, Relevant context, Output, Verify, Edit and execute

## Stack

- Next.js App Router
- React + TypeScript
- Prisma ORM
- Neon PostgreSQL (dedicated project to be provisioned)
- Vercel hosting

## Local setup

~~~bash
npm install
cp .env.example .env
npm run dev
~~~

Set DATABASE_URL and DIRECT_URL before running Prisma database commands.

## Project status

The public course landing page and initial domain schema are being established. Learner authentication, persistent course delivery, enrolment management, assignment review, and database provisioning are next. Paystack integration is intentionally deferred until account access is recovered.

See docs/architecture.md for the architecture, security boundaries, and implementation sequence.
