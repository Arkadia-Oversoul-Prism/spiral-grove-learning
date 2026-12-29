import { describe, expect, it } from "vitest";
import { parsePublicEnquiry } from "@/lib/public-enquiry";

const valid = {
  name: "Ada Okafor",
  email: "ADA@example.com",
  phone: "+2348012345678",
  organization: "Example Ltd",
  message: "I would like to learn more.",
  channel: "EMAIL",
  consentToContact: true,
  marketingConsent: false,
};

describe("parsePublicEnquiry", () => {
  it("normalizes contact details and records optional marketing preference", () => {
    expect(parsePublicEnquiry(valid)).toEqual({
      name: "Ada Okafor",
      email: "ada@example.com",
      phone: "+2348012345678",
      organization: "Example Ltd",
      message: "I would like to learn more.",
      channel: "EMAIL",
      marketingConsent: false,
    });
  });

  it("requires explicit permission to respond to the enquiry", () => {
    expect(() => parsePublicEnquiry({ ...valid, consentToContact: false })).toThrow(/respond to this enquiry/i);
  });

  it("does not require or infer marketing consent", () => {
    expect(parsePublicEnquiry(valid).marketingConsent).toBe(false);
    expect(() => parsePublicEnquiry({ ...valid, marketingConsent: "yes" })).toThrow(/marketing preference/i);
  });

  it("requires the contact detail matching the selected channel", () => {
    expect(() => parsePublicEnquiry({ ...valid, channel: "WHATSAPP", phone: "" })).toThrow(/WhatsApp number/i);
    expect(() => parsePublicEnquiry({ ...valid, channel: "EMAIL", email: "" })).toThrow(/email address/i);
  });

  it("rejects invalid channels and malformed email addresses", () => {
    expect(() => parsePublicEnquiry({ ...valid, channel: "SMS" })).toThrow(/contact channel/i);
    expect(() => parsePublicEnquiry({ ...valid, email: "not-an-email" })).toThrow(/valid email/i);
  });

  it("enforces message length limits", () => {
    expect(() => parsePublicEnquiry({ ...valid, message: "x".repeat(1501) })).toThrow(/1500 characters/i);
  });
});
