import type { Prisma } from "@prisma/client";
import { db } from "./db";

export type AuditInput = {
  actorType: "SYSTEM" | "LEARNER" | "ADMIN";
  actorId?: string | null;
  userId?: string | null;
  eventType: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ipHash?: string | null;
};

export function auditRecord(input: AuditInput): Prisma.AuditEventUncheckedCreateInput {
  return {
    actorType: input.actorType,
    actorId: input.actorId ?? null,
    userId: input.userId ?? null,
    eventType: input.eventType,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    ipHash: input.ipHash ?? null,
  };
}

export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await db.auditEvent.create({ data: auditRecord(input) });
  } catch (error) {
    console.error("Audit write failed:", input.eventType, error instanceof Error ? error.message : "unknown");
  }
}
