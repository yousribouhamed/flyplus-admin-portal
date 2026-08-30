"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProfileData } from "@/components/profile/profile-data";

export function ProfileOverviewBoard() {
  const router = useRouter();
  const { profile } = useProfileData();
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-14 bg-[#ead7ff]">
              <AvatarImage src="https://i.pravatar.cc/112?img=45" alt={fullName} />
              <AvatarFallback>{profile.firstName.slice(0, 1)}{profile.lastName.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="truncate text-[18px] font-semibold text-[#101828]">{fullName}</h1>
              <p className="mt-1 text-[13px] font-medium text-[#667085]">{profile.gender} · {profile.nationality}</p>
            </div>
          </div>
          <Button onClick={() => router.push("/profile/edit")}>Edit Profile</Button>
        </div>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Personal Information</h2>
        <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          <Detail label="First name" value={profile.firstName} />
          <Detail label="Last name" value={profile.lastName} />
          <Detail label="Role" value={profile.role} />
          <Detail label="Travel agency" value={profile.travelAgency} />
          <Detail label="Date of birth" value={profile.dateOfBirth || "Not provided"} />
        </dl>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Security Information</h2>
        <div className="mt-3 divide-y divide-[#eaecf0]">
          <SecurityRow label="Email address" value={profile.email} action="Update email" onClick={() => router.push("/profile/security/email")} />
          <SecurityRow label="Phone number" value={`${profile.phoneCode} ${profile.phone}`} action="Update phone" onClick={() => router.push("/profile/security/phone")} />
          <SecurityRow label="Password" value="Last updated 3 months ago" action="Update password" onClick={() => router.push("/profile/security/password")} />
        </div>
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>;
}

function SecurityRow({ label, value, action, onClick }: { label: string; value: string; action: string; onClick: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-2 last:pb-0">
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
        <p className="mt-1.5 break-words text-[15px] font-semibold text-[#22292f]">{value}</p>
      </div>
      <Button color="secondary" onClick={onClick}>{action}</Button>
    </div>
  );
}
