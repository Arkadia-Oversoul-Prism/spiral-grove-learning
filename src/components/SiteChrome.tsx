import Link from "next/link";
import type { AuthUser } from "@/lib/session";
import { LogoutButton } from "./LogoutButton";

function SpiralMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 16c0-2.3 2.5-3.8 4.4-2.5 2.1 1.4 1.6 4.8-.9 6-3.2 1.6-7.5-.4-7.9-4.3-.5-4.8 3.5-8.1 7.8-7.2 4.8 1 7.5 5.7 6.4 10.3-1.2 5.4-6.9 8.3-12 6.7-6-1.8-8.9-8.6-6.6-14.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SiteHeader({ user }: { user: AuthUser | null }) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="Spiral Grove Living University home">
          <span className="brand-mark">
            <SpiralMark />
          </span>
          <span className="wordmark">
            <span className="wordmark-name">Spiral Grove</span>
            <span className="wordmark-sub">Living University</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/#curriculum" className="hide-mobile">
            Programme
          </Link>
          <Link href="/#method" className="hide-mobile">
            Method
          </Link>
          <Link href="/#workbench" className="hide-mobile">
            Workbench
          </Link>
          <Link href="/enquire" className="hide-mobile">
            Enquire
          </Link>
          {user ? (
            <>
              <Link href="/dashboard">The Grove</Link>
              <Link href="/course">Course</Link>
              {user.role === "ADMIN" ? <Link href="/admin">Faculty</Link> : null}
              <span className="nav-user">{user.email}</span>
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
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Link className="brand" href="/" aria-label="Spiral Grove Living University home">
              <span className="brand-mark">
                <SpiralMark />
              </span>
              <span className="wordmark">
                <span className="wordmark-name">Spiral Grove</span>
                <span className="wordmark-sub">Living University</span>
              </span>
            </Link>
            <p className="mt-2">
              A practical learning institution for work, study, and everyday life. Human judgement
              stays at the centre.
            </p>
            <p className="tiny">Practical learning. Human judgement. Work you can use.</p>
          </div>
          <div className="footer-col">
            <h3>First programme</h3>
            <Link href="/#curriculum">Curriculum</Link>
            <Link href="/#method">The GROVE method</Link>
            <Link href="/#workbench">Practical workbench</Link>
            <Link href="/#enrol">Fees and access</Link>
          </div>
          <div className="footer-col">
            <h3>Learner access</h3>
            <Link href="/register">Create an account</Link>
            <Link href="/login">Sign in</Link>
            <Link href="/dashboard">The Grove</Link>
            <Link href="/sample-lesson">Free sample lesson</Link>
            <Link href="/enquire">Make an enquiry</Link>
            <Link href="/#support">Support</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Programme terms</Link>
            <Link href="/refunds">Refunds</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Spiral Grove Living University</span>
          <span>Support: <a href="mailto:spiralcommand.network@gmail.com">spiralcommand.network@gmail.com</a> · <a href="https://wa.me/2348144942818">WhatsApp +234 814 494 2818</a></span>
        </div>
      </div>
    </footer>
  );
}
