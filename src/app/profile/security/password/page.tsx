import { AppShell } from "@/components/app-shell";
import { ProfilePasswordBoard } from "@/components/profile/profile-password-board";

export default function UpdateProfilePasswordPage() {
  return (
    <AppShell
      activeSubItem="Profile"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Profile", href: "/profile" },
        { label: "Update Password" },
      ]}
    >
      <ProfilePasswordBoard />
    </AppShell>
  );
}
