import { AppShell } from "@/components/app-shell";
import { ProfileEditBoard } from "@/components/profile/profile-edit-board";

export default function EditProfilePage() {
  return (
    <AppShell
      activeSubItem="Profile"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Profile", href: "/profile" },
        { label: "Edit Profile" },
      ]}
    >
      <ProfileEditBoard />
    </AppShell>
  );
}
