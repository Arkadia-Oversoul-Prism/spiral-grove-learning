# Operations

This runbook covers local setup, database migrations, course seeding, and administrator bootstrap for Spiral Grove Living University.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled PostgreSQL connection used by the application. |
| `DIRECT_URL` | Direct PostgreSQL connection used by Prisma migrations. |
| `AUTH_SECRET` | At least 16 characters. Keys IP hashing. Required in production. |
| `APP_URL` | Public application origin, for example `https://learn.example.com`. |

Paystack variables are intentionally absent. Payment integration is deferred until the owner recovers access to the Paystack account.

Local sandboxes may export a `DATABASE_URL` for another project. Local scripts call `scripts/load-env.ts`, which loads `.env` over ambient values. When starting Next.js locally, source `.env` first:

```bash
set -a && . ./.env && set +a
npm run dev
```

## Database

```bash
npm run db:validate          # validate prisma/schema.prisma
npm run db:generate          # generate the Prisma client
npm run db:migrate           # apply committed migrations (prisma migrate deploy)
npm run db:seed              # idempotent course and lesson seed
```

`npm run db:seed` upserts the course by slug and each lesson by `(courseId, slug)`. Running it repeatedly does not duplicate records.

Use `npm run db:migrate:dev -- --name <change>` while developing to create a new migration. Never run `prisma db push` against a database that holds learner records.

## Administrator bootstrap

There is no default administrator and public registration always creates a `LEARNER`. Create or promote an administrator explicitly:

```bash
ADMIN_EMAIL=owner@example.com \
ADMIN_PASSWORD='use-a-long-unique-password' \
ADMIN_NAME='Course Owner' \
npm run admin:bootstrap
```

The script hashes the password with scrypt, sets the role to `ADMIN`, and writes an audit event. Re-running it rotates the password and is safe. Do not commit credentials or place them in `.env.example`.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

End-to-end verification against a running server:

```bash
npm run build
set -a && . ./.env && set +a
npm start &
E2E_ADMIN_EMAIL=owner@example.com E2E_ADMIN_PASSWORD='...' npm run verify:e2e
```

The script exercises registration, login, logout, enrolment entitlement, lesson progress, assignment submission, administrator review, learner isolation, CSRF rejection, rate limiting, and database persistence. It only mutates enrolment expiry when `DATABASE_URL` points at localhost, unless `E2E_ALLOW_REMOTE_DB=1`.

## Deployment notes

- Run `prisma migrate deploy` against `DIRECT_URL` before serving a new build.
- Run `prisma db seed` once per environment after migrations.
- Bootstrap the administrator out of band; never through the public registration form.
- The health endpoint is `/api/health` and reports database connectivity.
- Do not promote a preview deployment or merge to `main` without owner approval.
