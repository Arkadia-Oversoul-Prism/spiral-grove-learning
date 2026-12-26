# Spiral Grove Learning

## Payments — Flutterwave

The learner checkout creates a unique server-side Flutterwave transaction reference for each attempt. The server creates the hosted checkout using the published course price; the browser never supplies an amount or provider secret.

Required server-only environment variables:

- `FLW_SECRET_KEY`: Flutterwave secret key. Store only in the Vercel server environment; never use a `NEXT_PUBLIC_` prefix.
- `FLW_SECRET_HASH`: the webhook secret hash configured under Flutterwave Dashboard → Settings → Webhooks. Keep it private and set the exact same value in the server environment.
- `APP_URL`: public application origin used to construct the payment return URL.

Configure the Flutterwave webhook URL as:

`https://<production-host>/api/payments/webhook`

Subscribe to charge events and enable webhook retries. The endpoint validates the `verif-hash` header, then re-queries Flutterwave's transaction verification API before changing payment state or activating access. The callback also requires the provider transaction ID and performs the same server-side verification.

A payment is fulfilled only when the provider confirms successful status, the exact locally generated transaction reference, NGN currency, the learner's account email, and an amount at least equal to the stored course price. A conditional database state transition ensures duplicate callbacks/webhooks cannot create duplicate enrolments or audit events. A successful verification and the 30-day enrolment activation are committed in one database transaction. Failed, abandoned, reversed, pending, or mismatched transactions never grant access.

The payment audit trail records checkout initialization, checkout initialization failures, and verified payment plus enrolment activation. Existing Paystack payment records and webhook verification remain supported for historical attempts.

Use Flutterwave test credentials and test payment instruments on Preview first. Switch to live credentials only after preview acceptance and an explicit production rollout decision. Never commit payment secrets.


For Vercel Preview deployments, the payment return URL uses the deployment-specific `VERCEL_URL` so verification remains in the same preview database. Production uses `APP_URL`.
