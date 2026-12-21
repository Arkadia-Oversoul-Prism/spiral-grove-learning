"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client-api";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST", body: {} });
      router.push("/");
      router.refresh();
    } catch {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="btn btn-ghost btn-small" onClick={handleLogout} disabled={busy}>
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
