"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

type Mode = "login" | "register";

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    if (isRegister && password !== String(form.get("confirmPassword") ?? "")) { setError("The two passwords do not match."); return; }
    setBusy(true);
    try {
      const body = isRegister
        ? {
            email,
            password,
            displayName: String(form.get("displayName") ?? ""),
            marketingEmailOptIn: form.get("marketingEmailOptIn") === "yes",
          }
        : { email, password };
      const result = await apiFetch<{ user?: { role?: string } }>(isRegister ? "/api/auth/register" : "/api/auth/login", { body });
      const defaultDestination = result.user?.role === "OPERATIONS" ? "/operations" : result.user?.role === "ADMIN" ? "/admin" : "/dashboard";
      router.push(next && next !== "/dashboard" && next.startsWith("/") ? next : defaultDestination);
      router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Something went wrong."); setBusy(false); }
  }

  return <form onSubmit={handleSubmit} noValidate>
    {error ? <div className="form-error" role="alert">{error}</div> : null}
    {isRegister ? <div className="field"><label htmlFor="displayName">Your name</label><input className="input" id="displayName" name="displayName" autoComplete="name" required minLength={2} maxLength={80}/></div> : null}
    <div className="field"><label htmlFor="email">Email address</label><input className="input" id="email" name="email" type="email" autoComplete="email" required maxLength={254}/></div>
    <div className="field"><label htmlFor="password">Password</label><input className="input" id="password" name="password" type="password" autoComplete={isRegister?"new-password":"current-password"} required minLength={isRegister?10:undefined} maxLength={200}/>{isRegister?<span className="hint">At least 10 characters. Use something you do not use elsewhere.</span>:null}</div>
    {isRegister?<div className="field"><label htmlFor="confirmPassword">Confirm password</label><input className="input" id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} maxLength={200}/></div>:null}
    {isRegister ? <div className="field consent-field">
      <label className="checkbox-label" htmlFor="marketingEmailOptIn">
        <input id="marketingEmailOptIn" name="marketingEmailOptIn" type="checkbox" value="yes" />
        <span>Yes, send me occasional emails from Spiral Grove with course updates, learning resources and programme offers.</span>
      </label>
      <span className="hint">Optional. Leave this unchecked if you do not want promotional emails. Creating an account does not subscribe you.</span>
    </div> : null}
    <button className="btn btn-block" type="submit" disabled={busy}>{busy?"Please wait…":isRegister?"Create my account":"Sign in"}</button>
    <p className="form-note mt-2">{isRegister?<>Already have an account? <Link href="/login">Sign in</Link>.</>:<>New here? <Link href="/register">Create an account</Link>.</>}</p>
  </form>;
}
