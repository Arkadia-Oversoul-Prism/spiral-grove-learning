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
    <main className="narrow auth-wrap">
      <div className="card auth-card">
        <div className="eyebrow">Create your learner account</div>
        <h1 className="section-heading">Start with one real task.</h1>
        <p className="muted">
          Registration is free and does not charge you. It creates your account so the course
          administrator can activate your enrolment.
        </p>
        <AuthForm mode="register" next={next} />
        <hr className="divider" />
        <p className="tiny muted mb-0">
          We store your name, email address, and a salted password hash. We never store your
          password in plain text and never ask for payment details on this page.
        </p>
      </div>
      <p className="tiny muted center mt-2">
        <Link href="/">← Back to the course page</Link>
      </p>
    </main>
  );
}
