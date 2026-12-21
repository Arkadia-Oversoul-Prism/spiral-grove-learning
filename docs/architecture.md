# Spiral Grove Learning Platform — Architecture

**Product:** SG-MINI-001 — AI for Everyday Work  
**Status:** First release implemented. Authentication, enrolment entitlement, lessons, progress, assignment review, and administration are live in the application. Payment integration is deliberately deferred.  
**Primary constraint:** mobile-first, low-friction, affordable delivery for learners in Nigeria.

## 1. Product boundary

The first release is a focused learning product, not a general-purpose LMS.

- One published product initially: AI for Everyday Work.
- ₦3,000 one-time purchase; 30-day access.
- Five short lessons, practical prompts, one final assignment.
- Learner completes work independently; structured feedback is bounded.
- Admin can manage course content, enrolments, submissions, and learner access.
- Mobile web is the primary experience; desktop remains supported.

## 2. Runtime architecture

- Web application: Next.js App Router + React + TypeScript, deployed on Vercel.
- Persistent data: a dedicated Neon PostgreSQL project, isolated for this product.
- Data access: Prisma ORM; database access stays server-side.
- Authentication: scrypt password hashes, opaque session tokens stored as SHA-256 hashes, database-backed sessions, CSRF double-submit tokens, and PostgreSQL rate limits.
- Content: course and lesson records in PostgreSQL; lesson body is rendered server-side.
- Assignment evidence: text is stored in PostgreSQL for the MVP; uploads are deferred.
- Observability: `/api/health` reports application state and a live database probe.

## 3. Application layers

~~~text
Mobile/desktop browser
        |
Next.js pages and route handlers
        |
Domain services
  - identity and access
  - course catalogue and lesson delivery
  - enrolment and expiry
  - lesson progress
  - assignment submission and review
        |
Prisma data-access layer
        |
Dedicated Neon PostgreSQL
~~~

Route handlers validate inputs and call domain services. Domain services enforce access rules. Prisma is never imported into client components.

## 4. Core domain model

- User: learner/admin identity.
- Course: title, slug, price, currency, access duration, publication state.
- Lesson: ordered course content and publication state.
- Enrollment: user/course entitlement, status, start and expiry dates, source.
- LessonProgress: completion state for a lesson within an enrolment.
- AssignmentSubmission: task brief, first draft, final work, reflection, score, and feedback.
- AuditEvent: append-only record of important administrative and entitlement events.

The initial schema contains no credentials or payment secrets. Enrolment is the source of truth for learning access; a payment provider must never grant access directly from a browser redirect.

## 5. Access rules

1. Public visitors can read published course information only.
2. Authenticated learners can read lessons only with an ACTIVE, unexpired enrolment.
3. Learners can update only their own progress and submissions.
4. Admin actions are server-authorized and audited.
5. Expired or suspended enrolments cannot access lesson content.
6. Payment confirmation, when added, calls the same enrolment service used by approved manual/admin grants.

## 6. Planned API surface

| Route | Purpose | State |
|---|---|---|
| GET /api/health | Runtime health summary | Implemented |
| POST /api/auth/* | Learner sign-in/account flow | Planned |
| GET /api/courses/:slug | Published course information | Planned |
| GET /api/lessons/:slug | Protected lesson delivery | Planned |
| POST /api/progress | Mark lesson progress | Planned |
| POST /api/submissions | Submit final assignment | Planned |
| GET/POST /api/admin/* | Admin course and learner operations | Planned |
| POST /api/payments/initialize | Create a payment attempt | Deferred |
| POST /api/payments/webhook | Verify provider event and grant entitlement | Deferred |

## 7. Payment boundary — deliberately last

The application is designed so Paystack can be added without coupling course delivery or enrolment logic to Paystack.

When account recovery is complete:
1. A server-side adapter initializes a transaction for exactly ₦3,000 / 300,000 kobo / NGN.
2. The server stores a pending payment attempt with an internal order reference.
3. The browser is redirected to hosted Paystack checkout.
4. A signed webhook is verified against the raw request body and configured webhook secret.
5. The server verifies transaction reference, amount, currency, and expected order.
6. A database transaction marks payment successful and activates the matching enrolment exactly once.
7. Duplicate webhook deliveries are idempotent; a browser callback alone never grants access.

Secret keys remain in server-only Vercel environment variables. They are never committed, exposed to client bundles, or sent through chat. Test mode precedes live mode.

## 8. Neon database resource

- Neon project: `spiral-grove-learning-production`
- Project ID: `polished-sky-51956495`
- Region: AWS Europe West 2 (London), selected as the nearest currently available Neon region to the initial Nigerian audience.
- PostgreSQL: 17
- Default branch: `main` (`br-patient-block-bjt505du`)
- Database: `spiral_grove`
- Application role: `spiral_grove_app`
- Compute: autoscaling 0.25–1 CU; account policy currently keeps the endpoint active (suspend timeout 0).
- Restore history: 6 hours, the maximum allowed by the current Neon account.
- Connectivity smoke test: PASS — authenticated as `spiral_grove_app`, database `spiral_grove`, PostgreSQL 17.12.
- Vercel environment: `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) stored as sensitive variables for production, preview, and development. Values are not recorded in Git.
- Schema has not yet been applied; no learner or course tables have been created.

## 9. Environments and release discipline

- main: production branch, kept deployable.
- foundation/mobile-learning-platform: isolated implementation branch for this increment.
- Vercel is linked to GitHub; no production deployment is considered complete until a successful build and runtime check are observed.
- Neon database will be a new, isolated project named for Spiral Grove. Existing Arkadia, Rhema, Personal Writer, and Daily Word Engine databases are not reused.
- Environment variables are configured in Vercel, not committed to Git.

## 10. MVP implementation sequence

1. Foundation and public course page — in progress.
2. Validate the Prisma schema and apply the initial migration to the provisioned Neon database.
3. Implement learner identity and session security.
4. Implement course/lesson persistence and protected lesson delivery.
5. Implement enrolment, expiry, progress, and assignment submission.
6. Implement admin review and learner support workflow.
7. Test mobile usability, authorization boundaries, and persistence.
8. Add Paystack last, after account recovery; run test-mode end-to-end checks before enabling live payments.

## 11. Explicit non-goals for first release

- Native Android/iOS apps.
- AI tutor or automated marking.
- Unlimited personal mentoring.
- Public community/social feed.
- Complex subscriptions, coupons, certificates, or affiliate payouts.
- File uploads and video hosting unless learner evidence shows they are necessary.
