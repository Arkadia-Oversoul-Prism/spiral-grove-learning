"use client";

import { useState } from "react";

type ContactChannel = "EMAIL" | "WHATSAPP";

export function PublicEnquiryForm() {
  const [channel, setChannel] = useState<ContactChannel>("EMAIL");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      organization: String(form.get("organization") ?? ""),
      message: String(form.get("message") ?? ""),
      channel,
      consentToContact: form.get("consentToContact") === "on",
      marketingConsent: form.get("marketingConsent") === "on",
      website: String(form.get("website") ?? ""),
    };
    try {
      const response = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(result.error?.message ?? "We could not submit your enquiry. Please try again.");
      setSent(true);
      formElement.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We could not submit your enquiry. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="notice" role="status" aria-live="polite">
        <h2>Thank you for contacting Spiral Grove.</h2>
        <p>We have received your enquiry. Our team will respond through the contact channel you selected.</p>
        <button className="btn btn-secondary" type="button" onClick={() => setSent(false)}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <div className="detail-grid">
        <div className="field">
          <label htmlFor="enquiry-name">Your name *</label>
          <input className="input" id="enquiry-name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="enquiry-organization">Organisation (optional)</label>
          <input className="input" id="enquiry-organization" name="organization" maxLength={120} autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="enquiry-email">Email address</label>
          <input className="input" id="enquiry-email" name="email" type="email" maxLength={254} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="enquiry-phone">Phone / WhatsApp</label>
          <input className="input" id="enquiry-phone" name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </div>
      </div>

      <fieldset className="field">
        <legend>How should we respond? *</legend>
        <div className="btn-row">
          <label className="choice"><input type="radio" name="contactChannel" checked={channel === "EMAIL"} onChange={() => setChannel("EMAIL")} /> Email</label>
          <label className="choice"><input type="radio" name="contactChannel" checked={channel === "WHATSAPP"} onChange={() => setChannel("WHATSAPP")} /> WhatsApp</label>
        </div>
        <p className="tiny muted">Please provide the matching email address or WhatsApp number above.</p>
      </fieldset>

      <div className="field">
        <label htmlFor="enquiry-message">How can we help? (optional)</label>
        <textarea className="input" id="enquiry-message" name="message" rows={4} maxLength={1500} placeholder="Tell us about the programme, group training or partnership you are interested in." />
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-website">Leave this field empty</label>
        <input id="enquiry-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="choice">
        <input type="checkbox" name="consentToContact" required />
        <span>I agree that Spiral Grove may contact me to respond to this enquiry. *</span>
      </label>
      <label className="choice">
        <input type="checkbox" name="marketingConsent" />
        <span>I would also like to receive occasional programme and learning updates. This is optional and can be withdrawn.</span>
      </label>

      <p className="tiny muted">Your enquiry is used to respond to your request. Marketing updates are optional and are not required to submit this form. Read our <a className="link-arrow" href="/privacy">Privacy Notice</a>.</p>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
