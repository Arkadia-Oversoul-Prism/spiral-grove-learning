export type EnrolmentAccess = {
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "SUSPENDED" | "EXPIRED";
  startsAt: Date | null;
  expiresAt: Date | null;
};

export function canAccessCourse(
  enrolment: EnrolmentAccess,
  now: Date = new Date()
): boolean {
  if (enrolment.status !== "ACTIVE") return false;
  if (enrolment.startsAt && enrolment.startsAt > now) return false;
  if (enrolment.expiresAt && enrolment.expiresAt <= now) return false;
  return true;
}

export function calculateAccessExpiry(start: Date, accessDays: number): Date {
  if (!Number.isInteger(accessDays) || accessDays < 1) {
    throw new Error("accessDays must be a positive integer");
  }
  const expiry = new Date(start);
  expiry.setUTCDate(expiry.getUTCDate() + accessDays);
  return expiry;
}
