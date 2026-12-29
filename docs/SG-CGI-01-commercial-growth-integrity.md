# SG-CGI-01 — Commercial Growth & Integrity Specification

**Product:** Spiral Grove Living University  
**Programme in market:** AI for Everyday Work  
**Status:** Architecture specification / Phase 1 implementation baseline  
**Repository baseline:** `main` at `ed5d5de907741ddfd3501e7ec591433e7a67be7d`  
**Production database:** Neon project `polished-sky-51956495`, database `spiral_grove`, default branch `br-patient-block-bjt505du`  
**Production application:** `https://spiral-grove-learning.vercel.app`  
**Change boundary:** This document does not change application code, database schema, production data, payment configuration, advertising spend, or customer communications.

## 1. Purpose

Define a reusable, auditable commercial operating system that connects demand generation, lead management, sales conversion, verified payment, learner fulfilment, support, retention and referrals.

The system must increase commercial throughput without weakening the University's promises, customer privacy, payment integrity, human review obligations or financial controls.

**Core invariant:** a prospect, checkout, payment, enrolment, learner, completion and referral are distinct states. A later state must never be inferred from an earlier one.

## 2. Product and offer facts

The initial offer is **AI for Everyday Work**:

- Five self-paced lessons.
- Guided practical exercises and reusable prompts.
- One final assignment reviewed by a human.
- Approximately 60–90 minutes.
- One-time price: **₦3,000**.
- Thirty days of access after verified payment and activation.
- Beginner-friendly; no technical background required.

The system must use the published Course record as the authoritative source for programme price, currency, publication state and access duration. Marketing copy may use approved claims only. No invented accreditation, certificates, testimonials, guaranteed outcomes, employment claims, scarcity or discounts.

## 3. Existing production baseline — inspected read-only

### 3.1 Application and repository

The current production main commit is `ed5d5de907741ddfd3501e7ec591433e7a67be7d`. The application already contains:

- Learner registration, login, sessions and learner dashboard.
- Course, lesson, lesson progress and assignment submission/review.
- Enrolment and access-window management.
- Flutterwave checkout initialization, server verification and webhook route.
- Payment records, idempotency keys and audit events.
- ADMIN and scoped OPERATIONS workspaces.
- Lead pipeline with assignment, stages, follow-up dates and interaction history.
- Operations read-only payment/enrolment support view.
- ADMIN commercial report for payment totals and lead funnel.
- Public sample lesson, privacy, terms, refund/payment support and contact information.

The current schema includes `UserRole.LEARNER`, `OPERATIONS`, and `ADMIN`. Do not introduce a second CRM or a parallel learner/payment database.

### 3.2 Production database

Read-only inspection of Neon main confirmed the following tables:

`User`, `Session`, `Course`, `Lesson`, `Enrollment`, `LessonProgress`, `AssignmentSubmission`, `Payment`, `AuditEvent`, `RateLimitBucket`, `Lead`, `LeadActivity`, and `_prisma_migrations`.

The production migration registry contains the initial learning-platform migration and the two operations/lead-pipeline migrations. The live schema matches the repository's current Prisma model for the inspected commercial tables.

Read-only aggregate snapshot at inspection time:
- Leads: 0
- Lead activities: 0
- Payments: 1
- Enrolments: 2
- Audit events: 43
- OPERATIONS users: 1

These are a point-in-time operational snapshot, not a revenue or sales claim.

### 3.3 Important gaps and risks

1. **No public lead capture:** the current lead API is authenticated for OPERATIONS/ADMIN. There is no safe public enquiry capture flow.
2. **No consent ledger:** the Lead model has no explicit marketing-consent state, consent timestamp, notice/version, channel preference or opt-out record.
3. **No durable campaign attribution model:** Lead has a free-text `source`; Payment and Enrollment do not carry a structured campaign/referral attribution key.
4. **Conversion linkage is incomplete:** Lead has `convertedUserId`, but the commercial journey must reliably link a paid enrolment to the originating lead without treating a manually selected CONVERTED stage as proof of a sale.
5. **No campaign/referral entities:** there is no campaign calendar, approved asset registry, referral/partner attribution or commission ledger.
6. **No outbound messaging provider integration:** no approved transactional email/WhatsApp Business delivery adapter or delivery-status ledger is established by this inspection.
7. **Audit helper reliability:** current `recordAudit` catches and logs database write errors. Critical commercial state changes must not silently succeed without their required audit record; those writes should be part of the same database transaction where feasible.
8. **Refund detail limitation:** Payment currently stores a REFUNDED status but no partial-refund amount, provider refund reference or refund settlement timestamp. The existing report correctly warns that provider settlement must be reconciled separately.
9. **Payment acceptance remains unverified:** no live end-to-end payment/webhook acceptance test has been run. This specification does not authorize a real charge or change live payment settings.
10. **Migration discipline:** repository migrations and the live `_prisma_migrations` registry must be reconciled before any schema rollout. No `db push` against production.

## 4. Architecture principles

- Extend existing `Lead`, `LeadActivity`, `Payment`, `Enrollment`, `AuditEvent` and existing role-aware workspaces.
- Keep one authoritative learner identity, one payment ledger and one enrolment record.
- Flutterwave server-side verification remains the only online-payment authority.
- Checkout creation, browser return, client-side status, screenshots and prospect stage are not payment proof.
- Enrolment activation is allowed only after a verified provider transaction matches reference, amount, currency, account identity and the expected course.
- Payment state transition, enrolment activation and critical audit event should commit atomically.
- All webhook and automation handlers must be idempotent, retry-safe and observable.
- Marketing consent is distinct from service/transactional communications.
- Outbound marketing is opt-in, channel-specific where required, frequency-controlled and immediately suppressible after opt-out.
- AI may draft, classify and recommend. A human approves public claims, campaigns, refunds, exceptional access grants and assignment reviews.
- No secrets in client code, logs, content, prompts or repository files.
- Minimise personal data; never collect card numbers, PINs, OTPs or passwords in CRM/support records.

## 5. Target operating model

### 5.1 Brand and campaign operations

Provide a controlled Brand Studio containing:
- Approved identity references, logo/wordmark files, colour/type rules and tone guidance.
- Approved programme facts and claims library.
- Reusable content templates for LinkedIn, Facebook, Instagram, WhatsApp, email and partner outreach.
- Campaign briefs, audience, channel, dates, budget ceiling, landing destination and owner.
- Asset versions, reviewer, approval status and publication evidence.

Campaign lifecycle: `DRAFT → REVIEW → APPROVED → SCHEDULED → ACTIVE → PAUSED/COMPLETED`.

Only APPROVED campaign assets may be scheduled or published. The initial release may store drafts and approvals without automatically publishing to social networks.

### 5.2 Lead and CRM operations

Extend the existing lead pipeline with:
- Structured source, campaign and referral attribution.
- Consent status, notice version, timestamp, source and channel preferences.
- Opt-out/suppression state and timestamp.
- Duplicate detection and safe merge/resolve workflow.
- Next-action owner and due date.
- Link to the resulting registered user and verified payment/enrolment.

Pipeline stages remain operational labels: `NEW`, `CONTACTED`, `QUALIFIED`, `CONVERTED`, `LOST`. A CONVERTED stage must be derived or validated against a real paid enrolment (or a separately labelled non-revenue complimentary grant), not treated as revenue itself.

### 5.3 Sales and payment operations

- Preserve Flutterwave hosted checkout and server-side verification.
- Store campaign/referral attribution against the checkout/payment attempt using server-validated identifiers.
- Distinguish `checkout_started`, `payment_pending`, `payment_verified`, `payment_failed`, `payment_refunded` and `enrolment_activated`.
- Never activate from a redirect alone.
- Provide payment exception queues for pending, mismatched, duplicate, failed and refunded cases.
- Reconcile local payment records with provider transaction and settlement/refund records.
- Record partial and full refund details before presenting net revenue as final.
- Never ask a customer to pay again while a previous transaction is unresolved.

### 5.4 Learner fulfilment and support

On verified payment:
1. Commit payment state, enrolment activation and critical audit record.
2. Enqueue a durable welcome/activation notification.
3. Notify learner with sign-in/access instructions and support details.
4. Track notification delivery/failure without reversing valid enrolment.
5. Monitor lesson progress and assignment submissions.
6. Route every final assignment to a human review queue.
7. Record reviewer, review timestamp, outcome and feedback.
8. Ask for feedback only through approved, consent-respecting channels.

The notification queue must not be the source of truth for enrolment. A delivery failure creates a support/retry task; it does not revoke access.

### 5.5 Referrals and partnerships

Phase 1 records referral source and campaign attribution only. A later phase may add:
- Partner/ambassador profiles and approval.
- Unique referral codes/links.
- Attribution windows and conflict rules.
- Verified-enrolment counts.
- Agreed reward/commission terms and payable ledger.
- Partner performance and fraud review.

No commissions, discounts or financial incentives may be promised until terms, accounting, fraud controls and approval are defined.

## 6. Phase 1 release — Revenue Foundation

### SG-CGI-01A: Lead capture and consent

- Add a public enquiry endpoint/form with server-side validation, rate limiting, abuse controls and minimal fields.
- Show the privacy notice and explain the purpose of the enquiry.
- Keep enquiry-response permission separate from optional marketing opt-in.
- Record consent evidence: purpose, channel, notice version, timestamp and capture source.
- No pre-checked marketing consent.
- Provide a clear opt-out/suppression path.
- Public submissions must not expose the authenticated operations API or reveal whether an email is registered.

### SG-CGI-01B: CRM and attribution

- Extend existing Lead records rather than creating a second CRM.
- Add structured campaign/source/referral attribution and consent/suppression records.
- Preserve current assignment, activity, follow-up and role controls.
- Add duplicate detection and lead-to-user conversion linkage.
- Show source/campaign on lead detail and commercial reporting.
- Operations may manage assigned leads and approved communications; ADMIN retains configuration and privileged access.

### SG-CGI-01C: Payment-to-enrolment integrity

- Preserve existing provider verification and idempotency.
- Ensure payment, enrolment and required audit event are atomic.
- Add structured attribution propagation from checkout to payment and enrolment.
- Ensure duplicate webhooks/verification requests cannot duplicate fulfilment or messages.
- Add an exception view for unresolved payments.
- Add refund reference, amount, currency, status and timestamps before claiming net revenue.
- Do not initiate a live charge or modify live provider configuration as part of this release.

### SG-CGI-01D: Learner notifications and support queue

- Add a durable notification/outbox record with event key, channel, recipient reference, template version, status, attempts, timestamps and provider message ID where applicable.
- Use an approved provider adapter only after the provider and credentials are configured by the owner.
- Separate transactional service notices from promotional marketing.
- Add an admin/operations support queue for delivery failures, access problems, payment exceptions and assignment-review due dates.
- Do not send unsolicited bulk messages or automate personal WhatsApp accounts.

### SG-CGI-01E: Commercial dashboard

Extend the existing commercial report with:
- Leads by source/campaign and stage.
- Qualified-to-paid conversion based on verified payments.
- Checkout starts versus verified payments.
- Verified gross collections, confirmed refunds and retained/net figures with clear definitions.
- Enrolments activated and notification failures.
- Learner activation, lesson progress, assignment submission and human-review turnaround.
- Referral/partner metrics when implemented.
- Data freshness timestamp and reconciliation warnings.

No click, impression, checkout start, pending payment, complimentary place or manually changed lead stage may be counted as paid revenue.

## 7. Roles and permissions

| Capability | LEARNER | OPERATIONS | ADMIN |
|---|---:|---:|---:|
| View own learning/payment state | Yes | No | Support-only as authorised |
| Capture/manage assigned leads | No | Yes | Yes |
| View all leads and reassign | No | No | Yes |
| Record customer interaction | No | Assigned leads | Yes |
| View payment support status | Own records | Read-only scoped view | Yes |
| Change payment status or grant access | No | No | Restricted ADMIN workflow |
| Manage team roles | No | No | Yes |
| Approve campaigns/public claims | No | Draft/recommend | Yes |
| Approve refunds/financial adjustments | No | No | Authorised ADMIN only |
| Review final assignments | No | No | Human reviewer role under current policy |
| View audit history | Own relevant events only | Scoped operational events | Yes |

Permission checks must exist at both page and API/data-access boundaries. Hiding a button is not authorization.

## 8. Automation catalogue and guardrails

| Automation | Trigger | Action | Guardrail |
|---|---|---|---|
| Enquiry intake | Valid public enquiry | Create/resolve Lead and activity | Rate limit, validation, consent evidence |
| Lead assignment | New lead | Assign owner or queue | ADMIN-defined routing |
| Follow-up reminder | Due follow-up | Create task/notification | No auto-send without consent/provider |
| Checkout attribution | Checkout initialized | Attach validated source/campaign | Never trust arbitrary client price |
| Payment fulfilment | Provider verification succeeds | Atomic payment + enrolment + audit | Idempotent; exact transaction match |
| Welcome notice | Enrolment activated | Enqueue transactional notice | Retry-safe; access remains authoritative |
| Inactivity reminder | Approved inactivity threshold | Enqueue learner reminder | Service policy and channel permission |
| Assignment review task | Submission received | Queue human reviewer | Never auto-mark human review |
| Feedback request | Completion/review | Queue approved request | Optional; consent and suppression |
| Referral attribution | Verified referred enrolment | Record conversion | No reward until approved terms |
| Campaign reporting | Scheduled interval | Aggregate attributed outcomes | Verified revenue only |
| Exception escalation | Retry exhausted/mismatch | Create incident/task and alert | Never silently drop |

All automation records must identify the event, trigger, action, result, retry count, timestamps and human approval where applicable. Use unique event keys and bounded retry/backoff. Dead-lettered failures must be visible.

## 9. Minimum data model additions (subject to detailed migration design)

Prefer a small, normalised extension:
- Campaign and CampaignAsset/approval metadata.
- Lead attribution fields or a dedicated attribution relation.
- Consent/communication-preference ledger with immutable evidence.
- Notification/outbox and delivery-attempt records.
- Payment refund detail (provider refund reference, amount, currency, status, timestamps).
- Explicit attribution linkage from Lead → User → Payment → Enrollment.
- Optional Partner/ReferralCode/ReferralConversion in a later phase.

Avoid storing raw ad-platform credentials, card data, OTPs, full message content where unnecessary, or broad personal profiles. Add indexes for actual lookup and reporting paths. Use restrictive foreign keys and retention/deletion rules appropriate to each record class.

## 10. Acceptance criteria

### A. Lead and privacy
- Anonymous enquiry creates one lead only after validation and rate-limit checks.
- Repeated submission is deduplicated or safely flagged.
- Enquiry-response permission and optional marketing opt-in are distinct.
- Consent evidence is retained and visible to authorised staff.
- Opt-out suppresses future promotional sends across channels.
- OPERATIONS cannot view or change unassigned leads or ADMIN-only settings.

### B. Attribution and sales
- Campaign/source/referral identifier persists from approved landing link through lead, checkout, payment and enrolment.
- Unknown or tampered campaign identifiers cannot change price, course or payment authority.
- A lead is not counted as paid conversion until a verified payment and associated enrolment exist.
- Complimentary grants are labelled separately and excluded from revenue.

### C. Payment and fulfilment
- Pending, failed, abandoned, wrong-amount, wrong-currency, wrong-reference and mismatched-identity transactions never activate access.
- A verified transaction activates the correct enrolment once.
- Repeated webhook and callback events do not duplicate enrolment, audit events or welcome notifications.
- A notification failure does not reverse a verified payment or valid enrolment.
- Refund reporting distinguishes original amount, refunded amount and retained amount.

### D. Audit and recoverability
- Critical state change and its required audit event commit atomically.
- Audit write failure cannot be silently treated as success for critical actions.
- Automation failures are observable, retry-safe and recoverable.
- Each manual override records actor, reason, before/after state and timestamp.

### E. Dashboard and reporting
- Funnel totals reconcile to underlying lead, payment and enrolment records.
- Paid revenue uses verified payment/refund data only.
- Report definitions, date ranges, currency and freshness are visible.
- No personal data is exposed to users without the relevant permission.

### F. Regression and release
- Existing learner registration/login, lessons, progress, assignments and human review remain intact.
- Existing ADMIN and OPERATIONS least-privilege tests pass.
- Prisma schema validation, migration checks, typecheck, lint, tests and production build pass.
- Preview acceptance uses isolated/test data and test provider credentials only.
- Production migration and deployment require a separate explicit release decision.
- No live payment acceptance test, real customer charge, advertising spend or outbound bulk campaign is authorised by this specification.

## 11. Release sequencing

1. **Baseline and hardening:** reconcile current schema/migrations, close role/lead pipeline acceptance gaps, make critical audit writes reliable, verify current payment logic by code/tests without initiating a live charge.
2. **Lead capture and consent:** public enquiry intake, consent evidence, suppression and duplicate handling.
3. **Attribution and CRM:** source/campaign tracking and paid-conversion linkage.
4. **Fulfilment automation:** transactional outbox, provider adapter, learner/support queues.
5. **Commercial reporting:** funnel, campaign and fulfilment metrics with reconciliation.
6. **Growth extensions:** campaign publishing integrations, paid advertising, referral/partner rewards and retention campaigns only after earlier stages pass.

Each release is a separate small PR with tests and explicit acceptance evidence. Do not combine database migration, provider configuration, live charges, advertising spend and bulk messaging in one release.

## 12. Operational decisions still required before integrations are enabled

- Owner-approved transactional email provider and sender identity.
- Whether WhatsApp Business Platform will be used, and the approved account/provider.
- Marketing consent wording, privacy notice version and retention schedule reviewed for applicable Nigerian data-protection obligations.
- Campaign approval owner and budget authority.
- Refund decision authority and finance reconciliation procedure.
- Assignment-review service target and escalation owner.
- Whether referral rewards will exist; if so, exact terms and accounting treatment.

These decisions do not block implementing internal data structures and draft workflows, but outbound sending, paid advertising and incentive payouts remain disabled until explicitly approved.

## 13. Non-goals for Phase 1

- Replacing the current learning platform or payment provider.
- Creating a separate third-party CRM.
- Automatically publishing public content without approval.
- Unsolicited WhatsApp or email blasts.
- AI-only grading or fabricated learner testimonials.
- Guaranteed income, jobs, certificates or learning outcomes.
- Commission payouts or discounts without approved terms.
- Any production schema change or real payment test without a separate release authorization.

---

**Definition of done:** Spiral Grove can trace a consenting prospect from a known source to a verified paid enrolment, deliver the promised learning access, fulfil human review, support the customer, reconcile the money and explain every consequential system action from durable records.
