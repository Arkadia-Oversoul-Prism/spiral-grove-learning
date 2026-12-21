import Link from "next/link";
import type { AuthUser } from "@/lib/session";
import { LogoutButton } from "./LogoutButton";

export function SiteHeader({ user }: { user: AuthUser | null }) {
  return (
    <header className="shell site-header">
      <Link className="brand" href="/" aria-label="Spiral Grove Living University home">
        <span className="brand-mark" aria-hidden="true">
          ✳
        </span>
        <span>Spiral Grove</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/#curriculum" className="hide-mobile">
          Curriculum
        </Link>
        <Link href="/#method" className="hide-mobile">
          GROVE
        </Link>
        {user ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/course">Course</Link>
            {user.role === "ADMIN" ? <Link href="/admin">Admin</Link> : null}
            <LogoutButton />
          </>
        ) : (
          <>
            <Link href="/login">Sign in</Link>
            <Link className="btn btn-small" href="/register">
              Create account
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              ✳
            </span>
            <span>Spiral Grove Living University</span>
          </div>
          <p className="tiny mt-1 mb-0">Practical learning. Human judgement. Work you can use.</p>
        </div>
        <div className="footer-links">
          <Link href="/">Home</Link>
          <Link href="/#curriculum">Curriculum</Link>
          <Link href="/#faq">Questions</Link>
          <Link href="/login">Sign in</Link>
        </div>
      </div>
    </footer>
  );
}
