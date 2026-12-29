import { ApiError } from "./http";
import { normalizeEmail, optionalText, requireText } from "./validation";

export const PUBLIC_ENQUIRY_NOTICE_VERSION = "2026-12-29-v1";

export type PublicEnquiryInput = {
  name: string;
  email: string | null;
  phone: string | null;
  organization: string | null;
  message: string | null;
  channel: "EMAIL" | "WHATSAPP";
  marketingConsent: boolean;
};

export function parsePublicEnquiry(body: Record<string, unknown>): PublicEnquiryInput {
  const name = requireText(body.name, "Name", { min: 2, max: 100 });
  const emailText = optionalText(body.email, "Email", 254);
  const email = emailText ? normalizeEmail(emailText) : null;
  const phone = optionalText(body.phone, "Phone / WhatsApp", 40);
  const organization = optionalText(body.organization, "Organisation", 120);
  const message = optionalText(body.message, "Message", 1500);
  if (body.channel !== "EMAIL" && body.channel !== "WHATSAPP") {
    throw new ApiError(400, "invalid_contact_channel", "Choose email or WhatsApp as your preferred contact channel.");
  }
  const channel = body.channel;
  if (channel === "EMAIL" && !email) {
    throw new ApiError(400, "contact_required", "Add an email address for email contact.");
  }
  if (channel === "WHATSAPP" && !phone) {
    throw new ApiError(400, "contact_required", "Add a WhatsApp number for WhatsApp contact.");
  }
  if (body.consentToContact !== true) {
    throw new ApiError(400, "contact_consent_required", "Please confirm that we may respond to this enquiry.");
  }
  if (typeof body.marketingConsent !== "boolean") {
    throw new ApiError(400, "invalid_marketing_consent", "Marketing preference must be selected.");
  }
  return { name, email, phone, organization, message, channel, marketingConsent: body.marketingConsent };
}
