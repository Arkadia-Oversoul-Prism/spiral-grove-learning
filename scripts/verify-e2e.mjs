#!/usr/bin/env node
/**
 * End-to-end verification against a running server.
 *
 *   set -a && . ./.env && set +a
 *   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run verify:e2e
 *
 * The script creates throwaway learner accounts, exercises the real HTTP API,
 * and checks persistence in PostgreSQL. Database mutation checks run only when
 * DATABASE_URL points at localhost, unless E2E_ALLOW_REMOTE_DB=1 is set.
 */
import { PrismaClient } from "@prisma/client";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
const RUN = Date.now().toString(36);
const COURSE_SLUG = "ai-for-everyday-work";
const runSeed = [...RUN].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 65000, 7);
const ipFor = (slot) => `10.${Math.floor(runSeed / 250) % 250}.${runSeed % 250}.${slot}`;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (the account created by npm run admin:bootstrap).");
  process.exit(1);
}

const dbHost = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).hostname : "";
const localDb = ["localhost", "127.0.0.1", "::1", ""].includes(dbHost) || process.env.E2E_ALLOW_REMOTE_DB === "1";
const db = localDb ? new PrismaClient() : null;

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

class Jar {
  cookies = new Map();
  absorb(setCookies) {
    for (const raw of setCookies) {
      const [pair] = raw.split(";");
      const index = pair.indexOf("=");
      if (index < 0) continue;
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1).trim();
      if (!value) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }
  get(name) {
    return this.cookies.get(name);
  }
  header() {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join("; ");
  }
}

async function request(jar, path, options = {}) {
  const { method = "GET", body, ip = "198.51.100.10", csrfToken, omitCsrf = false, origin = BASE } = options;
  if (method !== "GET" && !omitCsrf && !jar.get("sg_csrf")) {
    await request(jar, "/api/auth/session", { ip });
  }
  const headers = { "x-forwarded-for": ip };
  if (jar.header()) headers.cookie = jar.header();
  if (method !== "GET") {
    headers.origin = origin;
    if (!omitCsrf) headers["x-csrf-token"] = csrfToken ?? jar.get("sg_csrf") ?? "";
  }
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  jar.absorb(response.headers.getSetCookie?.() ?? []);
  const text = (await response.text()).replace(/<!--.*?-->/g, "");
  return { status: response.status, location: response.headers.get("location"), text };
}

function json(response) {
  try {
    return JSON.parse(response.text);
  } catch {
    return null;
  }
}

function lessonSlugs(html) {
  return [...new Set([...html.matchAll(/href="\/course\/lessons\/([^"]+)"/g)].map((match) => match[1]))];
}

async function main() {
  const anon = new Jar();
  const learner = new Jar();
  const admin = new Jar();
  const other = new Jar();

  const emailA = `e2e-${RUN}-a@example.test`;
  const emailB = `e2e-${RUN}-b@example.test`;
  const passwordA = "learner-password-123";
  const passwordB = "other-password-123";

  const health = await request(anon, "/api/health");
  const healthJson = json(health);
  check("health endpoint returns 200", health.status === 200, `status ${health.status}`);
  check("health reports database ok", healthJson?.checks?.database === "ok", JSON.stringify(healthJson?.checks));
  check("health reports configuration ok", healthJson?.checks?.configuration === "ok", JSON.stringify(healthJson?.checks));

  const landing = await request(anon, "/");
  check("landing page renders", landing.status === 200 && landing.text.includes("AI for Everyday Work"));
  check("landing page states the price", landing.text.includes("₦3,000"));
  check("landing page explains GROVE", landing.text.includes("GROVE") && landing.text.includes("Verify"));

  const anonSession = json(await request(anon, "/api/auth/session"));
  check("anonymous session has no user", anonSession?.user === null);
  check("anonymous session issues CSRF cookie", Boolean(anon.get("sg_csrf")));

  const anonDashboard = await request(anon, "/dashboard");
  check("anonymous /dashboard redirects to login", anonDashboard.status === 307 && anonDashboard.location?.includes("/login"));

  const anonAdminApi = await request(anon, "/api/admin/enrollments", {
    method: "POST",
    body: { action: "grant", email: emailA, courseSlug: COURSE_SLUG },
  });
  check("anonymous admin API is rejected", anonAdminApi.status === 401, `status ${anonAdminApi.status}`);

  const registerA = await request(learner, "/api/auth/register", {
    method: "POST",
    ip: ipFor(20),
    body: { email: emailA, password: passwordA, displayName: "E2E Learner" },
  });
  check("learner registration succeeds", registerA.status === 201, `${registerA.status} ${registerA.text}`);
  check("registration sets a session cookie", Boolean(learner.get("sg_session")));

  const duplicate = await request(new Jar(), "/api/auth/register", {
    method: "POST",
    ip: ipFor(21),
    body: { email: emailA, password: passwordA, displayName: "Duplicate" },
  });
  check("duplicate registration is rejected", duplicate.status === 409, `status ${duplicate.status}`);

  const sessionA = json(await request(learner, "/api/auth/session"));
  check("session returns the registered learner", sessionA?.user?.email === emailA && sessionA?.user?.role === "LEARNER");

  const lockedCourse = await request(learner, "/course");
  check("course is locked without enrolment", lockedCourse.status === 307, `status ${lockedCourse.status}`);

  const lockedProgress = await request(learner, "/api/progress", {
    method: "POST",
    body: { courseSlug: COURSE_SLUG, lessonSlug: "understand-the-work", completed: true },
  });
  check("progress update is denied without enrolment", lockedProgress.status === 403, `status ${lockedProgress.status}`);

  const learnerAdminPage = await request(learner, "/admin");
  check("learner is redirected away from /admin", learnerAdminPage.status === 307 && learnerAdminPage.location === "/dashboard");

  const oldSessionCookie = learner.get("sg_session");
  const logout = await request(learner, "/api/auth/logout", { method: "POST", ip: ipFor(20) });
  check("logout succeeds", logout.status === 200);
  check("logout clears the session cookie", !learner.get("sg_session"));

  const replay = new Jar();
  replay.cookies.set("sg_session", oldSessionCookie);
  const replayed = json(await request(replay, "/api/auth/session"));
  check("logged-out session token is invalid server-side", replayed?.user === null);

  const loginA = await request(learner, "/api/auth/login", {
    method: "POST",
    ip: ipFor(20),
    body: { email: emailA, password: passwordA },
  });
  check("learner can sign in", loginA.status === 200, `status ${loginA.status}`);

  const wrongPassword = await request(new Jar(), "/api/auth/login", {
    method: "POST",
    ip: ipFor(22),
    body: { email: emailA, password: "definitely-wrong-password" },
  });
  check("wrong password is rejected generically", wrongPassword.status === 401 && wrongPassword.text.includes("incorrect"));

  const loginAdmin = await request(admin, "/api/auth/login", {
    method: "POST",
    ip: ipFor(30),
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  check("administrator can sign in", loginAdmin.status === 200, `status ${loginAdmin.status}`);
  check("administrator role is returned", json(loginAdmin)?.user?.role === "ADMIN");

  const grant = await request(admin, "/api/admin/enrollments", {
    method: "POST",
    ip: ipFor(30),
    body: { action: "grant", email: emailA, courseSlug: COURSE_SLUG, notes: "E2E verification" },
  });
  const grantJson = json(grant);
  check("administrator can grant enrolment", grant.status === 200 && grantJson?.enrollment?.status === "ACTIVE", `${grant.status} ${grant.text}`);

  const coursePage = await request(learner, "/course");
  check("enrolled learner can open the course", coursePage.status === 200);
  const slugs = lessonSlugs(coursePage.text);
  check("course exposes all five lessons", slugs.length === 5, `found ${slugs.length}`);

  const lessonPage = await request(learner, `/course/lessons/${slugs[0]}`);
  check("lesson page renders instructional content", lessonPage.status === 200 && lessonPage.text.includes("Learning objective") && lessonPage.text.includes("Guided exercise") && lessonPage.text.includes("Knowledge check"));

  for (const slug of slugs) {
    const progress = await request(learner, "/api/progress", {
      method: "POST",
      body: { courseSlug: COURSE_SLUG, lessonSlug: slug, completed: true },
    });
    check(`lesson ${slug} completion persists`, progress.status === 200, `${progress.status} ${progress.text}`);
  }

  const dashboard = await request(learner, "/dashboard");
  check("dashboard shows full lesson progress", dashboard.status === 200 && dashboard.text.includes("5 of 5"));

  const submissionPayload = {
    courseSlug: COURSE_SLUG,
    taskBrief: "Write a 150-word reply to a customer asking whether we deliver to Ibadan, for a Lagos-only business.",
    contextSupplied: "Our business delivers within Lagos only. The customer is polite but disappointed. We can offer a pickup point.",
    firstDraft: "Dear customer, thank you for reaching out. We do deliver to Ibadan and your order will arrive in two days. Please confirm.",
    reviewNotes: "The draft invented a delivery service and a timeline. I checked our policy and removed both claims, then offered pickup.",
    finalWork: "Hello Amina, thank you for asking about delivery to Ibadan. We currently deliver within Lagos only, so I cannot promise delivery to Ibadan. We can hold your order at our Yaba pickup point for seven days.",
    reflection: "I learned that the first draft guessed at our delivery policy. Next time I will put the policy in the context before drafting.",
  };
  const submit = await request(learner, "/api/submissions", {
    method: "POST",
    body: submissionPayload,
  });
  const submitJson = json(submit);
  check("learner can submit the assignment", submit.status === 201 && submitJson?.status === "SUBMITTED", `${submit.status} ${submit.text}`);

  const assignmentPage = await request(learner, "/assignment");
  check("learner sees the submitted status", assignmentPage.status === 200 && assignmentPage.text.includes("Submitted - awaiting review"));

  const adminList = await request(admin, "/admin/submissions");
  check("administrator sees the submission", adminList.status === 200 && adminList.text.includes(emailA));
  const submissionIds = [...new Set([...adminList.text.matchAll(/href="\/admin\/submissions\/([a-z0-9]+)"/g)].map((m) => m[1]))];
  const submissionId = submissionIds[0];
  check("submission detail link is present", Boolean(submissionId));

  const review = await request(admin, `/api/admin/submissions/${submissionId}/review`, {
    method: "POST",
    ip: ipFor(30),
    body: { scores: { task: 17, context: 18, draft: 16, review: 21, final: 13 }, feedback: "Clear task and strong corrections. Tighten the final formatting before sending." },
  });
  const reviewJson = json(review);
  check("administrator can record a rubric review", review.status === 200 && reviewJson?.score === 85, `${review.status} ${review.text}`);
  check("review result is PASSED at 85", reviewJson?.status === "PASSED");

  const reviewedPage = await request(learner, "/assignment");
  check("learner sees the score and pass status", reviewedPage.text.includes("85/100") && reviewedPage.text.includes("Passed"));
  check("learner sees reviewer feedback", reviewedPage.text.includes("Tighten the final formatting"));

  if (db) {
    const learnerRow = await db.user.findUnique({ where: { email: emailA } });
    check("password is stored as a scrypt hash", Boolean(learnerRow?.passwordHash?.startsWith("scrypt$")));
    check("password is not stored in plain text", learnerRow?.passwordHash !== passwordA);

    const enrolmentRow = await db.enrollment.findFirst({ where: { user: { email: emailA } }, include: { progress: true } });
    check("five lesson progress rows persist", enrolmentRow?.progress.filter((row) => row.completedAt).length === 5);

    const submissionRow = await db.assignmentSubmission.findUnique({ where: { id: submissionId } });
    check("submission and score persist", submissionRow?.score === 85 && submissionRow?.status === "PASSED");
    check("reviewer identity is recorded", Boolean(submissionRow?.reviewedById && submissionRow?.reviewedAt));

    const auditEvents = await db.auditEvent.count({ where: { userId: learnerRow?.id } });
    check("administrative actions are audited", auditEvents >= 1, `events ${auditEvents}`);

    if (enrolmentRow) {
      await db.enrollment.update({ where: { id: enrolmentRow.id }, data: { expiresAt: new Date(Date.now() - 86_400_000) } });
      const expiredCourse = await request(learner, "/course");
      const expiredProgress = await request(learner, "/api/progress", {
        method: "POST",
        body: { courseSlug: COURSE_SLUG, lessonSlug: slugs[0], completed: true },
      });
      check("expired enrolment cannot open the course", expiredCourse.status === 307, `status ${expiredCourse.status}`);
      check("expired enrolment cannot update progress", expiredProgress.status === 403, `status ${expiredProgress.status}`);

      await db.enrollment.update({ where: { id: enrolmentRow.id }, data: { expiresAt: new Date(Date.now() + 30 * 86_400_000) } });
      const restored = await request(learner, "/course");
      check("restored enrolment regains access", restored.status === 200);

      await db.enrollment.update({ where: { id: enrolmentRow.id }, data: { status: "SUSPENDED" } });
      const suspended = await request(learner, "/course");
      check("suspended enrolment cannot open the course", suspended.status === 307, `status ${suspended.status}`);
      await db.enrollment.update({ where: { id: enrolmentRow.id }, data: { status: "ACTIVE" } });
    }
  } else {
    console.log("SKIP  database mutation checks (DATABASE_URL is not local)");
  }

  const registerB = await request(other, "/api/auth/register", {
    method: "POST",
    ip: ipFor(40),
    body: { email: emailB, password: passwordB, displayName: "Other Learner" },
  });
  check("second learner can register", registerB.status === 201, `status ${registerB.status}`);

  const otherProgress = await request(other, "/api/progress", {
    method: "POST",
    body: { courseSlug: COURSE_SLUG, lessonSlug: slugs[0], completed: true },
  });
  check("learner without enrolment cannot update progress", otherProgress.status === 403);

  const otherAssignment = await request(other, "/assignment");
  check("learner without enrolment cannot open the assignment", otherAssignment.status === 307);

  const otherAdminApi = await request(other, "/api/admin/enrollments", {
    method: "POST",
    body: { action: "grant", email: emailB, courseSlug: COURSE_SLUG },
  });
  check("learner cannot call administrator APIs", otherAdminApi.status === 403, `status ${otherAdminApi.status}`);

  const otherAdminPage = await request(other, "/admin");
  check("learner cannot open the administrator area", otherAdminPage.status === 307 && otherAdminPage.location === "/dashboard");

  const missingCsrf = await request(learner, "/api/progress", {
    method: "POST",
    omitCsrf: true,
    body: { courseSlug: COURSE_SLUG, lessonSlug: slugs[0], completed: true },
  });
  check("progress update without CSRF token is rejected", missingCsrf.status === 403, `status ${missingCsrf.status}`);

  const badCsrf = await request(learner, "/api/progress", {
    method: "POST",
    csrfToken: "wrong-token-value",
    body: { courseSlug: COURSE_SLUG, lessonSlug: slugs[0], completed: true },
  });
  check("progress update with wrong CSRF token is rejected", badCsrf.status === 403, `status ${badCsrf.status}`);

  const throttled = new Jar();
  let sawLimit = false;
  for (let attempt = 0; attempt < 11; attempt += 1) {
    const response = await request(throttled, "/api/auth/login", {
      method: "POST",
      ip: ipFor(77),
      body: { email: `rate-${RUN}@example.test`, password: "wrong-password-value" },
    });
    if (response.status === 429) {
      sawLimit = true;
      break;
    }
  }
  check("repeated failed sign-ins are rate limited", sawLimit);

  const finalHealth = await request(anon, "/api/health");
  check("health remains ok after the journey", finalHealth.status === 200);

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log("\nFailures:");
    for (const failure of failures) console.log(`- ${failure}`);
  }
}

try {
  await main();
} catch (error) {
  console.error("E2E run crashed:", error);
  failed += 1;
} finally {
  await db?.$disconnect();
}

process.exit(failed === 0 ? 0 : 1);
