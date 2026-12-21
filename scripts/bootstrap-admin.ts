/**
 * Create or promote an administrator account.
 *
 * Usage:
 *   ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-long-password' npm run admin:bootstrap
 *
 * Never hardcode credentials here. The password is hashed with scrypt before storage.
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { loadLocalEnv } from "./load-env";

loadLocalEnv();

const db = new PrismaClient();

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const displayName = process.env.ADMIN_NAME?.trim() || "Administrator";

  if (!email || !password) {
    fail("Set ADMIN_EMAIL and ADMIN_PASSWORD. See docs/operations.md.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    fail("ADMIN_EMAIL is not a valid email address.");
  }
  if (password.length < 12) {
    fail("ADMIN_PASSWORD must be at least 12 characters.");
  }

  const passwordHash = await hashPassword(password);
  const existing = await db.user.findUnique({ where: { email } });

  const user = await db.user.upsert({
    where: { email },
    create: { email, displayName, passwordHash, role: "ADMIN" },
    update: { role: "ADMIN", passwordHash, displayName },
  });

  await db.auditEvent.create({
    data: {
      actorType: "SYSTEM",
      eventType: existing ? "admin.promoted" : "admin.created",
      entityType: "User",
      entityId: user.id,
      metadata: { email: user.email, previousRole: existing?.role ?? null },
    },
  });

  console.log(`${existing ? "Promoted" : "Created"} administrator ${user.email} (${user.id}).`);
}

main()
  .catch((error) => {
    console.error("Admin bootstrap failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
