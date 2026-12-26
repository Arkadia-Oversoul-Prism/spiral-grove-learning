"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/learners", label: "Learners" },
  { href: "/admin/enrollments", label: "Enrolments" },
  { href: "/admin/submissions", label: "Submissions" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/team", label: "Team access" },
  { href: "/admin/commercial", label: "Commercial report" },
  { href: "/operations/leads", label: "Lead pipeline" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return <nav className="faculty-nav" aria-label="Administration">
    {tabs.map((tab) => {
      const active = tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
      return <Link className="tab" href={tab.href} key={tab.href} aria-current={active ? "page" : undefined}>{tab.label}</Link>;
    })}
  </nav>;
}
