import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hasAuthSecret } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  let database = "ok";
  try {
    await db.$queryRaw`SELECT 1`;
  } catch {
    database = "error";
  }
  const configuration = hasAuthSecret() ? "ok" : "missing";
  const healthy = database === "ok" && configuration === "ok";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "spiral-grove-learning",
      checks: {
        application: "ok",
        database,
        configuration,
        payments: process.env.PAYSTACK_SECRET_KEY ? "configured" : "not_configured",
      },
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}
