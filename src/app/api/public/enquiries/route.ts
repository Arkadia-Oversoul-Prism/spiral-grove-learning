import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, apiErrorResponse, assertSameOrigin, clientIp, readJson } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashIp } from "@/lib/tokens";
import { parsePublicEnquiry, PUBLIC_ENQUIRY_NOTICE_VERSION } from "@/lib/public-enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const ipHash = hashIp(clientIp(request));
    await enforceRateLimit(
      `public-enquiry:${ipHash ?? "unknown"}`,
      5,
      60 * 60,
      "Too many enquiries have been submitted from this connection.",
    );
    const body = await readJson(request, 5000);

    // Honeypot submissions receive the same success response but never enter the CRM.
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 202 });
    }

    const enquiry = parsePublicEnquiry(body);
    const lead = await db.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          name: enquiry.name,
          email: enquiry.email,
          phone: enquiry.phone,
          organization: enquiry.organization,
          source: "website-enquiry",
          notes: enquiry.message,
          createdById: null,
        },
        select: { id: true },
      });

      await tx.leadConsent.createMany({
        data: [
          {
            leadId: created.id,
            purpose: "ENQUIRY_RESPONSE",
            channel: enquiry.channel,
            noticeVersion: PUBLIC_ENQUIRY_NOTICE_VERSION,
            source: "PUBLIC_WEBSITE_ENQUIRY",
            ipHash,
          },
          ...(enquiry.marketingConsent
            ? [{
                leadId: created.id,
                purpose: "MARKETING" as const,
                channel: enquiry.channel,
                noticeVersion: PUBLIC_ENQUIRY_NOTICE_VERSION,
                source: "PUBLIC_WEBSITE_ENQUIRY",
                ipHash,
              }]
            : []),
        ],
      });

      // Keep the creation audit event in the same transaction as the lead and consent evidence.
      await tx.auditEvent.create({
        data: {
          actorType: "SYSTEM",
          eventType: "lead.public_enquiry_created",
          entityType: "Lead",
          entityId: created.id,
          metadata: {
            source: "website-enquiry",
            contactChannel: enquiry.channel,
            marketingConsent: enquiry.marketingConsent,
            noticeVersion: PUBLIC_ENQUIRY_NOTICE_VERSION,
          },
          ipHash,
        },
      });
      return created;
    });

    return NextResponse.json({ ok: true, reference: lead.id }, { status: 201 });
  } catch (error) {
    if (error instanceof ApiError) return apiErrorResponse(error);
    return apiErrorResponse(error);
  }
}
