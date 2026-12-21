import Link from "next/link";
import { foundingCourse } from "@/lib/course";

export const metadata = {
  title: "AI for Everyday Work - a practical five-lesson course",
};

export default function HomePage() {
  return (
    <main className="shell">
      <section className="hero">
        <div className="eyebrow">
          Founding mini-course · {foundingCourse.code}
        </div>
        <h1>{foundingCourse.title}</h1>
        <p className="lede">
          {foundingCourse.subtitle}. Learn a repeatable way to use AI for real work: define the
          task, give useful context, build a draft, challenge it, and finish something you can
          actually use.
        </p>
        <div className="hero-meta">
          <span>◷ 60–90 minutes</span>
          <span>▣ 5 practical lessons</span>
          <span>◉ 30-day access</span>
          <span>▤ Smartphone-friendly</span>
        </div>
        <div className="btn-row">
          <Link className="btn" href="/register">
            Create your account
          </Link>
          <a className="btn btn-secondary" href="#curriculum">
            See the curriculum
          </a>
        </div>
        <p className="tiny mt-2" style={{ color: "#bcd2c6", marginBottom: 0 }}>
          ₦{foundingCourse.priceNaira.toLocaleString("en-NG")} one-time · Payment is being
          restored. Pilot places are activated manually by the course administrator.
        </p>
      </section>

      <section className="section" aria-labelledby="problem-heading">
        <div className="grid-2">
          <div className="card">
            <div className="eyebrow">The problem</div>
            <h2 className="section-heading" id="problem-heading">
              AI gives you words. It does not give you judgement.
            </h2>
            <p className="section-intro">
              Most people use AI like a magic box: type a rough request, copy whatever comes back,
              and hope it is good. The result is long, generic, and sometimes simply wrong.
            </p>
            <ul>
              <li>You are not sure what to ask for.</li>
              <li>The answer ignores your real situation.</li>
              <li>It sounds confident but contains invented facts.</li>
              <li>You still have to rewrite everything yourself.</li>
            </ul>
          </div>
          <div className="card">
            <div className="eyebrow">The promised outcome</div>
            <h2 className="section-heading">Leave with one finished piece of work.</h2>
            <p className="section-intro">
              This course teaches a method you can reuse. You bring one real task and finish it
              with your own judgement intact.
            </p>
            <ul className="checklist">
              {foundingCourse.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="curriculum" aria-labelledby="curriculum-heading">
        <div className="eyebrow">Curriculum</div>
        <h2 className="section-heading" id="curriculum-heading">
          Five lessons. One usable result.
        </h2>
        <p className="section-intro">
          Every lesson has a clear objective, a practical example, a guided exercise, a prompt you
          can reuse, and a short knowledge check. Lessons are protected: you need an active
          enrolment to open the full material.
        </p>
        <div className="card mt-3">
          <div className="lesson-list">
            {foundingCourse.lessons.map((lesson) => (
              <div className="lesson-row" key={lesson.number}>
                <span className="lesson-number" aria-hidden="true">
                  {lesson.number}
                </span>
                <div>
                  <div className="lesson-title">{lesson.title}</div>
                  <p className="lesson-summary">{lesson.summary}</p>
                </div>
                <span className="lesson-time">{lesson.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="method" aria-labelledby="method-heading">
        <div className="grid-2">
          <div>
            <div className="eyebrow">The GROVE method</div>
            <h2 className="section-heading" id="method-heading">
              A repeatable way to get useful work from AI.
            </h2>
            <p className="section-intro">
              GROVE is a five-step habit. It works for a job application, a customer reply, a
              student assignment, a proposal, or a report. You will use it in every lesson.
            </p>
            <p className="section-intro">
              The method is deliberately simple. It keeps the decisions with you and uses AI for
              what it is good at: drafting, restructuring, and surfacing options.
            </p>
          </div>
          <div className="card">
            <div className="method-list">
              {foundingCourse.method.map((item) => (
                <div className="method-item" key={item.letter}>
                  <span className="method-letter" aria-hidden="true">
                    {item.letter}
                  </span>
                  <div>
                    <strong>{item.word}</strong>
                    <span>{item.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="deliverables-heading">
        <div className="eyebrow">Practical deliverables</div>
        <h2 className="section-heading" id="deliverables-heading">
          Bring a real task. Leave with real work.
        </h2>
        <p className="section-intro">
          You choose the task. These are the kinds of work learners complete:
        </p>
        <div className="grid-3 mt-3">
          {foundingCourse.deliverables.map((deliverable) => (
            <div className="card card-tight" key={deliverable}>
              <p className="mb-0">{deliverable}</p>
            </div>
          ))}
          <div className="card card-tight" style={{ background: "var(--mint)" }}>
            <p className="mb-0">
              <strong>Or your own:</strong> any small piece of professional or study work you need
              to finish.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="who-heading">
        <div className="grid-2">
          <div className="card">
            <div className="eyebrow">Who it is for</div>
            <h2 className="section-heading" id="who-heading">
              Beginners welcome.
            </h2>
            <p>{foundingCourse.audience}</p>
            <p className="mb-0">
              No technical background is required. You need a smartphone or computer, an internet
              connection, and one task you care about finishing.
            </p>
          </div>
          <div className="card">
            <div className="eyebrow">What you get</div>
            <h2 className="section-heading">Everything you need to finish.</h2>
            <ul className="checklist">
              {foundingCourse.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="price-heading">
        <div className="grid-2">
          <div className="panel-soft">
            <div className="eyebrow">Price and access</div>
            <h2 className="section-heading" id="price-heading">
              ₦{foundingCourse.priceNaira.toLocaleString("en-NG")}
            </h2>
            <p className="mb-0">One-time purchase. 30 days of access from activation.</p>
            <hr className="divider" />
            <p className="small mb-0">
              <strong>Payment status:</strong> the payment account is being restored, so checkout
              is not open yet. During this pilot, the course administrator activates access
              manually. When payment opens, a verified payment will activate the same 30-day
              enrolment automatically. A browser redirect alone will never grant access.
            </p>
          </div>
          <div className="card">
            <div className="eyebrow">Start here</div>
            <h2 className="section-heading">Create your account.</h2>
            <p>
              Registration is free. It creates your learner account and lets the administrator
              attach your enrolment. You will not be charged by registering.
            </p>
            <div className="btn-row">
              <Link className="btn" href="/register">
                Create account
              </Link>
              <Link className="btn btn-secondary" href="/login">
                I already have an account
              </Link>
            </div>
            <p className="form-note mt-2 mb-0">
              Your password is stored as a salted hash. We never store or display it in plain text.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-heading">
        <div className="eyebrow">Questions</div>
        <h2 className="section-heading" id="faq-heading">
          Frequently asked questions
        </h2>
        <div className="faq card mt-3">
          {foundingCourse.faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="support-heading">
        <div className="panel-soft">
          <div className="eyebrow">Support</div>
          <h2 className="section-heading" id="support-heading">
            Need help getting in?
          </h2>
          <p className="mb-0">
            Contact the course administrator through the same channel that shared this course with
            you. If you registered but cannot open the lessons, your enrolment may still be
            pending activation.
          </p>
        </div>
      </section>
    </main>
  );
}
