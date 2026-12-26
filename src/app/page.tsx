import Link from "next/link";
import { foundingCourse } from "@/lib/course";

export const metadata = {
  title: "A practical university for work you can use",
  description:
    "Spiral Grove Living University teaches practical skills through real work, a repeatable method, and human judgement. Begin with AI for Everyday Work.",
};

const workbenchStages = [
  "Choose a real task",
  "Supply context",
  "Produce a first draft",
  "Review critically",
  "Correct the work",
  "Submit for review",
  "Receive human feedback",
];

export default function HomePage() {
  return (
    <main>
      <section className="shell hero-institutional" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="kicker">Spiral Grove Living University</p>
          <h1 className="display-xl hero-title" id="hero-heading">
            Practical learning.
            <br />
            <em>Human judgement.</em>
            <br />
            Work you can use.
          </h1>
          <p className="hero-lede">
            A small, independent university for the work adults actually need to do. Begin with one
            real task, learn a method you can keep, and finish something you can send, submit, or
            publish.
          </p>
          <div className="hero-actions">
            <Link className="btn" href="/register">
              Begin the first programme
            </Link>
            <Link className="btn btn-secondary" href="/login">
              Sign in to The Grove
            </Link>
          </div>
          <p className="hero-note">
            The first programme is open. Create your learner account, then complete the ₦3,000 Flutterwave
            checkout from your dashboard. Your 30-day access begins automatically after payment is
            verified.
          </p>
          <div className="hero-facts" aria-label="At a glance">
            <span>Five lessons</span>
            <span>60–90 minutes</span>
            <span>One practical assignment</span>
            <span>Human review</span>
          </div>
        </div>

        <aside className="prospectus" aria-labelledby="prospectus-heading">
          <p className="kicker kicker-plain">Now open · {foundingCourse.code}</p>
          <h2 id="prospectus-heading">{foundingCourse.title}</h2>
          <p className="prospectus-sub">{foundingCourse.subtitle}.</p>
          <dl className="fact-list">
            <div>
              <dt>Format</dt>
              <dd>Five self-paced lessons on mobile or desktop</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>Approximately 60–90 minutes, plus your own work</dd>
            </div>
            <div>
              <dt>Method</dt>
              <dd>The GROVE method: Goal, Relevant context, Output, Verify, Edit and execute</dd>
            </div>
            <div>
              <dt>Assessment</dt>
              <dd>One practical assignment, reviewed by a person against a published rubric</dd>
            </div>
            <div>
              <dt>Access</dt>
              <dd>30 days from activation</dd>
            </div>
            <div>
              <dt>Fee</dt>
              <dd>₦{foundingCourse.priceNaira.toLocaleString("en-NG")} one-time</dd>
            </div>
          </dl>
          <Link className="btn btn-block" href="/register">
            Create your learner account
          </Link>
          <p className="tiny">
            Create your account, then pay securely through Flutterwave from your learner dashboard. Access
            activates automatically after payment is verified.
          </p>
        </aside>
      </section>

      <section className="shell section" aria-labelledby="about-heading">
        <p className="section-index">01 · The university</p>
        <div className="editorial-split">
          <h2 id="about-heading">What is Spiral Grove?</h2>
          <div>
            <p className="lede">
              Spiral Grove Living University is a practical learning institution built around a
              simple observation: adults learn best when the work matters and the judgement stays
              with them.
            </p>
            <p className="muted">
              We teach short, serious programmes for work, study, and everyday life. Every
              programme ends in something real — not a certificate of attendance, not a quiz score,
              but a piece of work a learner can use. Teaching is direct, the reading is comfortable,
              and assessment is done by a person.
            </p>
            <div className="principles">
              <div className="principle">
                <span className="num">i.</span>
                <h3>Real work at the centre</h3>
                <p>You bring a task you already need to finish. The course is built around it.</p>
              </div>
              <div className="principle">
                <span className="num">ii.</span>
                <h3>Human judgement</h3>
                <p>Tools can draft. You decide what is true, useful, and ready to send.</p>
              </div>
              <div className="principle">
                <span className="num">iii.</span>
                <h3>A method you keep</h3>
                <p>Every lesson returns to GROVE, a repeatable habit rather than a trick.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section" aria-labelledby="problem-heading">
        <p className="section-index">02 · Why this exists</p>
        <div className="editorial-split">
          <div>
            <h2 id="problem-heading">AI gives you words. It does not give you judgement.</h2>
            <p className="lede">
              Most people use AI like a magic box: type a rough request, copy whatever comes back,
              and hope it is good.
            </p>
            <p className="muted">
              The result is often long, generic, and sometimes simply wrong. The answer ignores your
              real situation. It sounds confident while inventing facts. You still have to rewrite
              everything yourself.
            </p>
          </div>
          <div>
            <p className="kicker kicker-plain">What changes here</p>
            <ol className="outcome-list">
              {foundingCourse.outcomes.map((outcome, index) => (
                <li key={outcome}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>{outcome}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="shell section" id="curriculum" aria-labelledby="curriculum-heading">
        <p className="section-index">03 · The first programme</p>
        <div className="editorial-split">
          <h2 id="curriculum-heading">Five lessons. One finished piece of work.</h2>
          <p className="section-intro">
            Each lesson has a clear objective, a practical example, a guided exercise, a prompt you
            can reuse, and a short knowledge check. Lessons are protected: an active enrolment is
            required to open the full material.
          </p>
        </div>
        <ol className="curriculum-list">
          {foundingCourse.lessons.map((lesson) => (
            <li className="curriculum-row" key={lesson.number}>
              <span className="curriculum-num" aria-hidden="true">
                {String(lesson.number).padStart(2, "0")}
              </span>
              <div>
                <h3>{lesson.title}</h3>
                <p>{lesson.summary}</p>
              </div>
              <span className="curriculum-time">{lesson.duration}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2"><Link className="link-arrow" href="/sample-lesson">Read a free sample lesson before enrolling</Link></p>
        <div className="availability">
          <div>
            <span className="status-line">Available now</span>
            <h3>{foundingCourse.title}</h3>
            <p>
              The first Spiral Grove programme is open for registration. One course, five lessons,
              one human-reviewed assignment.
            </p>
          </div>
          <div>
            <span className="status-line" style={{ color: "var(--muted)" }}>
              Future offerings
            </span>
            <h3>Further programmes are in preparation.</h3>
            <p>
              No other course is open for enrolment yet. New programmes will be listed here when
              they are ready; we do not publish placeholders as if they were available.
            </p>
          </div>
        </div>
      </section>

      <section className="shell section" id="method" aria-labelledby="method-heading">
        <p className="section-index">04 · The method</p>
        <div className="editorial-split">
          <h2 id="method-heading">The GROVE method.</h2>
          <p className="section-intro">
            GROVE is a five-step habit. It works for a job application, a customer reply, a student
            assignment, a proposal, or a report. You will use it in every lesson. The method is
            deliberately simple: it keeps the decisions with you and uses AI for what it is good at
            — drafting, restructuring, and surfacing options.
          </p>
        </div>
        <div className="method-ledger">
          {foundingCourse.method.map((item) => (
            <div className="method-row" key={item.letter}>
              <span className="method-glyph" aria-hidden="true">
                {item.letter}
              </span>
              <h3>{item.word}</h3>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell section" id="workbench" aria-labelledby="workbench-heading">
        <p className="section-index">05 · The practical workbench</p>
        <div className="editorial-split">
          <h2 id="workbench-heading">The final assignment is a piece of work, not a quiz.</h2>
          <div>
            <p className="lede">
              The course culminates in one real deliverable. You choose the task, supply the
              context, draft it, challenge it, correct it, and submit it for human review.
            </p>
            <p className="muted">
              A reviewer scores the work against the published rubric — task definition, context,
              first draft, critical review, final quality and reflection — and writes feedback. The
              pass mark is 70 out of 100. If the work is not ready, you can revise and submit again.
            </p>
          </div>
        </div>
        <ol className="stage-track">
          {workbenchStages.map((stage, index) => (
            <li key={stage}>
              <span className="stage-num">{String(index + 1).padStart(2, "0")}</span>
              {stage}
            </li>
          ))}
        </ol>
      </section>

      <section className="shell section" aria-labelledby="deliverables-heading">
        <p className="section-index">06 · Practical deliverables</p>
        <div className="editorial-split">
          <h2 id="deliverables-heading">Bring a real task. Leave with real work.</h2>
          <p className="section-intro">
            You choose the task. These are the kinds of work learners complete, or you can bring
            another small piece of professional or study work you need to finish.
          </p>
        </div>
        <ul className="deliverable-list">
          {foundingCourse.deliverables.map((deliverable) => (
            <li key={deliverable}>{deliverable}</li>
          ))}
          <li>Your own task: any small piece of work you need to finish.</li>
        </ul>
      </section>

      <section className="shell section" aria-labelledby="audience-heading">
        <p className="section-index">07 · Who it is for</p>
        <div className="editorial-split">
          <div>
            <h2 id="audience-heading">Beginners welcome. No technical background required.</h2>
            <p className="lede">{foundingCourse.audience}</p>
            <p className="muted">
              You need a smartphone or computer, an internet connection, and one task you care about
              finishing. The lessons are written in plain language and can be completed without an
              instructor beside you.
            </p>
          </div>
          <div className="panel-soft">
            <p className="kicker kicker-plain">What enrolment provides</p>
            <ul className="checklist">
              {foundingCourse.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="shell section" id="enrol" aria-labelledby="price-heading">
        <p className="section-index">08 · Fees and access</p>
        <div className="enrolment-plate">
          <div>
            <p className="kicker">One programme · one fee</p>
            <h2 id="price-heading">₦{foundingCourse.priceNaira.toLocaleString("en-NG")}</h2>
            <p className="enrolment-terms">One-time purchase · 30 days of access from activation</p>
            <p>
              The fee covers the full programme: five lessons, the practical workbench, human review
              of your final assignment, and written feedback. There is no subscription.
            </p>
            <div className="btn-row">
              <Link className="btn btn-light" href="/register">
                Create your account
              </Link>
              <Link
                className="btn btn-secondary"
                href="/login"
                style={{ color: "var(--ivory)", borderColor: "rgba(247,242,231,0.4)" }}
              >
                I already have an account
              </Link>
            </div>
          </div>
          <div className="panel-soft">
            <p className="kicker kicker-plain">Payment status</p>
            <p>
              <strong>Checkout is available through Flutterwave.</strong> Complete the ₦3,000 payment on
              Flutterwave&apos;s secure hosted checkout. Your 30-day enrolment activates automatically only
              after our server verifies the transaction with Flutterwave.
            </p>
            <p>
              A browser redirect or a query parameter never grants access on its own. If confirmation is
              delayed, keep your payment reference and contact support. Do not pay again while the
              transaction is being checked.
            </p>
            <p className="tiny mb-0">No card details are requested or stored on this site.</p>
          </div>
        </div>
      </section>

      <section className="shell section" id="faq" aria-labelledby="faq-heading">
        <p className="section-index">09 · Questions</p>
        <div className="editorial-split">
          <h2 id="faq-heading">Frequently asked questions</h2>
          <div className="faq" style={{ marginTop: 0, borderTop: 0 }}>
            {foundingCourse.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="shell section" id="support" aria-labelledby="support-heading">
        <p className="section-index">10 · Support</p>
        <div className="editorial-split">
          <h2 id="support-heading">Need help getting in?</h2>
          <div>
            <p className="lede">
              Contact the Spiral Grove support team directly. We can help with account access, enrolment status, payment confirmation and course questions.
            </p>
            <p className="muted">
              If payment confirmation is delayed, keep your transaction reference and do not pay again while it is being checked. Never send your password, card PIN or one-time passcode to anyone.
            </p>
            <div className="btn-row">
              <a className="btn" href="mailto:spiralcommand.network@gmail.com">Email support</a>
              <a className="btn btn-secondary" href="https://wa.me/2348144942818">WhatsApp support</a>
              <Link className="btn btn-secondary" href="/login">
                Sign in
              </Link>
              <Link className="btn btn-secondary" href="/register">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
