import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUser } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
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
            <p className="kicker">The Grove · Learner access</p>
            <h2>Return to the work you started.</h2>
            <p>
              Your lessons, progress, and assignment are waiting. Sign in to continue where you
              left off, on the same account and the same saved progress.
            </p>
          </div>
          <blockquote>
            “Practical learning. Human judgement. Work you can use.”
            <cite>Spiral Grove Living University</cite>
          </blockquote>
        </aside>
        <div className="auth-panel">
          <div className="auth-card">
            <p className="kicker kicker-plain">Welcome back</p>
            <h1>Sign in to continue.</h1>
            <p className="muted">Access your lessons, progress, and the Workbench.</p>
            <AuthForm mode="login" next={next} />
            <hr className="divider" />
            <p className="tiny muted mb-0">
              Keep your account details private. If you have forgotten your password, contact the
              course administrator; password reset is handled manually during the pilot.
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
