-- Public enquiry capture reuses the existing Lead pipeline.
-- Public submissions have no authenticated creator; staff-created leads retain their creator FK.
ALTER TABLE "Lead" ALTER COLUMN "createdById" DROP NOT NULL;

CREATE TYPE "LeadConsentPurpose" AS ENUM ('ENQUIRY_RESPONSE', 'MARKETING');
CREATE TYPE "LeadConsentChannel" AS ENUM ('EMAIL', 'WHATSAPP');

CREATE TABLE "LeadConsent" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "purpose" "LeadConsentPurpose" NOT NULL,
  "channel" "LeadConsentChannel" NOT NULL,
  "noticeVersion" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revokedAt" TIMESTAMP(3),
  "ipHash" TEXT,
  CONSTRAINT "LeadConsent_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "LeadConsent_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "LeadConsent_leadId_purpose_channel_grantedAt_idx"
  ON "LeadConsent"("leadId", "purpose", "channel", "grantedAt");
CREATE INDEX "LeadConsent_purpose_revokedAt_idx"
  ON "LeadConsent"("purpose", "revokedAt");
