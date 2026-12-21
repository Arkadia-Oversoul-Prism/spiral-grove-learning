const styles: Record<string, string> = {
  ACTIVE: "badge badge-active",
  PASSED: "badge badge-passed",
  PENDING: "badge badge-pending",
  SUBMITTED: "badge badge-submitted",
  REVIEWED: "badge badge-neutral",
  EXPIRED: "badge badge-expired",
  SUSPENDED: "badge badge-suspended",
  REVISION_REQUIRED: "badge badge-revision",
  COMPLETED: "badge badge-neutral",
};

const labels: Record<string, string> = {
  ACTIVE: "Active",
  PASSED: "Passed",
  PENDING: "Pending",
  SUBMITTED: "Awaiting review",
  REVIEWED: "Reviewed",
  EXPIRED: "Expired",
  SUSPENDED: "Suspended",
  REVISION_REQUIRED: "Needs improvement",
  COMPLETED: "Completed",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className={styles[status] ?? "badge badge-neutral"}>{label ?? labels[status] ?? status}</span>;
}

export function ProgressBar({ percent, label }: { percent: number; label?: string }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div>
      <div className="progress-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Course progress"}>
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
      <p className="tiny muted mt-1 mb-0">
        {label ? `${label}: ` : ""}
        {value}% complete
      </p>
    </div>
  );
}
