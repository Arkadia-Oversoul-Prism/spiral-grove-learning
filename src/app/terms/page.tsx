import Link from "next/link";

export const metadata = { title: "Programme terms" };

export default function TermsPage() {
  return <main className="shell section"><p className="section-index">Participation and access</p><h1 className="display-md">Programme terms</h1>
    <p className="lede">These terms cover registration and participation in the currently available Spiral Grove programme, AI for Everyday Work.</p>
    <h2>Accounts</h2><p>Provide an email address you control and keep your sign-in details private. You are responsible for activity carried out through your account. Contact support promptly if you believe it has been accessed without permission.</p>
    <h2>Fees and access</h2><p>The published fee for the first programme is a one-time ₦3,000 payment. The course provides 30 days of access from verified activation. Access is activated only after the server verifies payment or an authorised administrator grants an approved complimentary place.</p>
    <h2>Learning and assessment</h2><p>Course materials are for your personal learning. Do not republish, resell or distribute them without written permission. Your final assignment is reviewed by a human against the published rubric. You remain responsible for checking and deciding whether your work is accurate and appropriate before using it.</p>
    <h2>Acceptable use</h2><p>Do not attempt to access another learner&apos;s account or records, interfere with the service, submit unlawful content, or misuse the platform or its payment flows.</p>
    <h2>Service changes</h2><p>We may update course materials, security controls and platform features to maintain or improve the service. We will not describe a programme as available until it is ready for enrolment.</p>
    <h2>Related policies and support</h2><p>Read our <Link href="/privacy">Privacy notice</Link> and <Link href="/refunds">Refund and payment support policy</Link>. For questions, email <a href="mailto:spiralcommand.network@gmail.com">spiralcommand.network@gmail.com</a> or WhatsApp <a href="https://wa.me/2348144942818">+234 814 494 2818</a>.</p>
  </main>;
}
