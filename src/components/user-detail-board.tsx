"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import type { User } from "@/data";
import { Alert } from "@/icons";
import { markDeleted } from "@/lib/deleted-records";

const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the user details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "updated the user role", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the associated airport", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the contact details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

export function UserDetailBoard({ user }: { user: User }) {
  const router = useRouter();
  const [invitationResent, setInvitationResent] = useState(false);
  const [showPending] = useState(user.status === "inactive");
  const [firstName, ...remainingNames] = user.name.split(" ");
  const lastName = remainingNames.join(" ") || "-";

  return <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
    <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex flex-wrap items-center gap-3"><h1 className="text-[18px] font-semibold text-brand">User Details</h1>{showPending && <span className="inline-flex items-center gap-2 rounded-lg bg-[#ffefd3] px-3 py-2 text-[13px] font-medium text-[#7a2e0e]"><Alert width={16} height={16} className="text-[#f79009]" />{invitationResent ? "Invitation resent" : <><span>Pending invitation.</span><button type="button" onClick={() => setInvitationResent(true)} className="font-semibold text-[#d86100] underline">Resend invite</button></>}</span>}</div><DetailPageActions
          onEdit={() => router.push(`/users/${encodeURIComponent(user.name)}/edit`)}
          deleteTitle="User"
          deleteLabel={user.name}
          onDeleted={() => {
            markDeleted("user", user.name);
            router.push("/users");
          }}
        /></div>
      <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5"><Detail label="First name" value={firstName} /><Detail label="Last name" value={lastName} /><Detail label="Email address" value={`${user.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`} /><Detail label="Contact number" value={user.contact} /><Detail label="Last active" value={<span className="inline-flex items-center gap-2 rounded-full border border-[#e4e7ec] px-2.5 py-1 text-[13px] font-medium"><span className="size-2 rounded-full bg-[#d92d20]" />12 min ago</span>} /><Detail label="Gender" value="Male" /><Detail label="Nationality" value={user.nationality} /><Detail label="Role" value={user.role} /><Detail label="Date of birth" value="04/03/1999" /></dl>
    </section>
    <section className="rounded-xl border border-[#d5dde2] bg-white p-5"><h2 className="text-[18px] font-semibold text-brand">Location</h2><dl className="mt-6 grid gap-6 sm:grid-cols-2"><Detail label="Airport" value="King Khaled Airport" /><Detail label="City" value="Abha" /></dl></section>
    <ActivityLog entries={logs} />
  </div>;
}
function Detail({ label, value }: { label: string; value: React.ReactNode }) { return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>; }
