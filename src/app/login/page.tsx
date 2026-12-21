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
    <main className="narrow auth-wrap">
      <div className="card auth-card">
        <div className="eyebrow">Welcome back</div>
        <h1 className="section-heading">Sign in to continue.</h1>
        <p className="muted">Access your lessons, progress, and assignment.</p>
        <AuthForm mode="login" next={next} />
        <hr className="divider" />
        <p className="tiny muted mb-0">
          By signing in you agree to keep your account details private. If you have forgotten your
          password, contact the course administrator; password reset is handled manually during the
          pilot.
        </p>
      </div>
      <p className="tiny muted center mt-2">
        <Link href="/">← Back to the course page</Link>
      </p>
    </main>
  );
}
