-- CreateTable
CREATE TABLE "EmailMarketingConsent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "noticeVersion" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "ipHash" TEXT,

    CONSTRAINT "EmailMarketingConsent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EmailMarketingConsent_userId_revokedAt_grantedAt_idx" ON "EmailMarketingConsent"("userId", "revokedAt", "grantedAt");

-- CreateIndex
CREATE INDEX "EmailMarketingConsent_revokedAt_grantedAt_idx" ON "EmailMarketingConsent"("revokedAt", "grantedAt");

-- AddForeignKey
ALTER TABLE "EmailMarketingConsent" ADD CONSTRAINT "EmailMarketingConsent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
