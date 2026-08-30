import { AppShell } from "@/components/app-shell";
import { ProfileVerificationBoard } from "@/components/profile/profile-verification-board";

export default function UpdateProfilePhonePage() {
  return (
    <AppShell
      activeSubItem="Profile"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Profile", href: "/profile" },
        { label: "Update Phone Number" },
      ]}
    >
      <ProfileVerificationBoard type="phone" />
    </AppShell>
  );
}
