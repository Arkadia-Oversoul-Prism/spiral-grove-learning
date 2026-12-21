"use client";

type ApiInit = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown };

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

async function ensureCsrf(): Promise<string | null> {
  let token = readCookie("sg_csrf");
  if (!token) {
    await fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" });
    token = readCookie("sg_csrf");
  }
  return token;
}

export async function apiFetch<T = unknown>(url: string, init: ApiInit = {}): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json" };
  const method = init.method ?? (init.body !== undefined ? "POST" : "GET");
  if (init.body !== undefined) headers["content-type"] = "application/json";
  if (method !== "GET") {
    const token = await ensureCsrf();
    if (token) headers["x-csrf-token"] = token;
  }
  const response = await fetch(url, {
    method,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const data = (await response.json().catch(() => ({}))) as {
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new Error(data?.error?.message ?? "Something went wrong. Please try again.");
  }
  return data as T;
}
