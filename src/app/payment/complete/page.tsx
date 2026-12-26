import Link from "next/link";
import { PaymentReturnStatus } from "@/components/PaymentReturnStatus";

export const metadata = { title: "Payment status" };

export default async function PaymentCompletePage({
  searchParams,
}: {
  searchParams: Promise<{
    reference?: string;
    tx_ref?: string;
    trxref?: string;
    transaction_id?: string;
    provider?: string;
  }>;
}) {
  const params = await searchParams;
  const reference = params.tx_ref ?? params.reference ?? params.trxref ?? "";
  const provider = params.provider === "flutterwave" || params.tx_ref
    ? "FLUTTERWAVE"
    : "PAYSTACK";
  return (
    <main className="shell page">
      <section className="empty-state">
        <p className="kicker kicker-plain">Spiral Grove · Checkout</p>
        <h1 className="display-md">Checking your payment.</h1>
        <PaymentReturnStatus
          reference={reference}
          transactionId={params.transaction_id}
          provider={provider}
        />
        <div className="btn-row mt-3">
          <Link className="btn btn-secondary" href="/dashboard">Return to dashboard</Link>
        </div>
      </section>
    </main>
  );
}
