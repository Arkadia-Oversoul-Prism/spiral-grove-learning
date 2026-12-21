import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "spiral-grove-learning",
    checks: { application: "ok", database: "not_configured", payments: "deferred" }
  });
}