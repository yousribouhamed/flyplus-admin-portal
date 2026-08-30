import { AppShell } from "@/components/app-shell";
import { ProfileOverviewBoard } from "@/components/profile/profile-overview-board";

export default function ProfilePage() {
  return (
    <AppShell
      activeSubItem="Profile"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Profile" },
      ]}
    >
      <ProfileOverviewBoard />
    </AppShell>
  );
}
