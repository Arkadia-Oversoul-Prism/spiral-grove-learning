# Spiral Grove Living University

Mobile-first learning platform for practical, affordable self-paced courses.

## Current product

**SG-MINI-001 — AI for Everyday Work: From Rough Input to Finished Output**

- Price: ₦3,000 one-time purchase; 30 days of access from activation
- Learning time: approximately 60–90 minutes across five lessons
- GROVE method: Goal, Relevant context, Output, Verify, Edit and execute
- One final practical assignment, reviewed by a human against a 100-point rubric (pass mark 70)

## What is implemented

- Public landing page with course outline, GROVE method, price, FAQ, and support guidance
- Learner registration, login, logout, and server-side sessions (scrypt password hashes, hashed session tokens)
- Enrolment-based entitlement enforced on the server for lessons, progress, and assignment operations
- All five lessons with objectives, examples, guided exercises, prompt builders, knowledge checks, and reflection
- Server-persisted lesson progress and a learner dashboard
- Final assignment submission with revisions and learner-visible review results
- Protected administrator area for learners, enrolments, submissions, rubric review, and audit events
- Idempotent course seed and a documented administrator bootstrap
- PostgreSQL schema prepared for future payment records; Paystack is deliberately deferred

## Stack

- Next.js 15 App Router, React 19, TypeScript
- Prisma 6 with PostgreSQL (Neon in production)
- Vercel hosting

## Local setup

```bash
npm install
cp .env.example .env      # set DATABASE_URL, DIRECT_URL, AUTH_SECRET, APP_URL
set -a && . ./.env && set +a
npm run db:migrate
npm run db:seed
npm run dev
```

If your shell exports a `DATABASE_URL` for another project, source `.env` first as shown. Local Prisma scripts already load `.env` over ambient values.

## Administrator

Public registration always creates a learner. Create the first administrator explicitly:

```bash
ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-long-unique-password' npm run admin:bootstrap
```

See `docs/operations.md` for migrations, seeding, verification, and deployment notes.

## Checks

```bash
npm run db:validate
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:e2e   # against a running server; see docs/operations.md
```

## Security summary

- Server-side session validation on every protected page and API
- Double-submit CSRF tokens plus same-origin checks on state-changing requests
- PostgreSQL-backed rate limits for registration and sign-in
- Learner records scoped to the authenticated user; administrator routes require the `ADMIN` role
- Administrative mutations and entitlement changes write audit events in the same transaction
- Security headers configured in `next.config.ts`; no secrets are exposed to client bundles

## Status

The first release is implemented on `foundation/mobile-learning-platform`. Payment checkout, webhooks, and payment-driven enrolment activation remain deferred until the owner recovers access to the Paystack account. Production promotion and merge to `main` require owner approval.
