import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Create your account" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [session, params] = await Promise.all([getSessionUser(), searchParams]);
  const next = params.next && params.next.startsWith("/") ? params.next : "/dashboard";
  if (session) redirect(next);

  return (
    <main>
      <div className="auth-layout">
        <aside className="auth-aside">
          <div>
            <p className="kicker">Begin · First programme</p>
            <h2>Start with one real task.</h2>
            <p>
              Create a learner account, bring a piece of work you need to finish, and learn a
              repeatable method for using AI without giving up your judgement.
            </p>
            <div className="hero-facts" style={{ borderColor: "rgba(247,242,231,0.2)" }}>
              <span style={{ color: "var(--brass-soft)" }}>Five lessons</span>
              <span style={{ color: "var(--brass-soft)" }}>60–90 minutes</span>
              <span style={{ color: "var(--brass-soft)" }}>Human review</span>
            </div>
          </div>
          <blockquote>
            “Bring a real task. Leave with real work.”
            <cite>The practical workbench</cite>
          </blockquote>
        </aside>
        <div className="auth-panel">
          <div className="auth-card">
            <p className="kicker kicker-plain">Create your learner account</p>
            <h1>Begin the first programme.</h1>
            <p className="muted">
              Registration is free and does not charge you. After creating your account, open your learner
              dashboard to complete the ₦3,000 Flutterwave checkout. Your 30-day course access activates
              automatically after the payment is verified.
            </p>
            <AuthForm mode="register" next={next} />
            <hr className="divider" />
            <p className="tiny muted mb-0">
              We store your name, email address, and a salted password hash. We never store your
              password in plain text and never ask for payment details on this page. Marketing emails
              are optional and are sent only when you actively select the consent checkbox above.
            </p>
            <p className="tiny mt-2 mb-0">
              <Link href="/">← Back to the university</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
