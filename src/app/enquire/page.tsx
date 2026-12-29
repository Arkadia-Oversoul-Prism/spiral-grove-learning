import { PublicEnquiryForm } from "@/components/PublicEnquiryForm";

export const metadata = {
  title: "Make an enquiry",
  description: "Contact Spiral Grove Living University about programmes, group learning and partnerships.",
};

export default function EnquirePage() {
  return (
    <main className="page">
      <div className="narrow">
        <p className="kicker">Spiral Grove Living University</p>
        <h1 className="display-lg">Start a conversation.</h1>
        <p className="lede">Ask us about AI for Everyday Work, learning programmes for your team, or a possible partnership. Tell us how you would like us to respond.</p>
        <div className="notice mt-2">
          <p><strong>Prefer direct support?</strong></p>
          <p className="mb-0">Email <a href="mailto:spiralcommand.network@gmail.com">spiralcommand.network@gmail.com</a> or WhatsApp <a href="https://wa.me/2348144942818">+234 814 494 2818</a>.</p>
        </div>
        <section className="mt-3" aria-labelledby="enquiry-form-heading">
          <h2 id="enquiry-form-heading">Your enquiry</h2>
          <PublicEnquiryForm />
        </section>
      </div>
    </main>
  );
}
