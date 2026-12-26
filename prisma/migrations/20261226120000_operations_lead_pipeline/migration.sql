-- Add a narrowly scoped operations role and a prospect/lead pipeline.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'OPERATIONS';
ALTER TYPE "AuditActorType" ADD VALUE IF NOT EXISTS 'OPERATIONS';
CREATE TYPE "LeadStage" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST');

CREATE TABLE "Lead" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT,
  "phone" TEXT,
  "organization" TEXT,
  "source" TEXT,
  "stage" "LeadStage" NOT NULL DEFAULT 'NEW',
  "notes" TEXT,
  "nextFollowUpAt" TIMESTAMP(3),
  "lastContactedAt" TIMESTAMP(3),
  "assignedToId" TEXT,
  "createdById" TEXT NOT NULL,
  "convertedUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Lead_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Lead_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Lead_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "Lead_stage_nextFollowUpAt_idx" ON "Lead"("stage", "nextFollowUpAt");
CREATE INDEX "Lead_assignedToId_stage_idx" ON "Lead"("assignedToId", "stage");
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
