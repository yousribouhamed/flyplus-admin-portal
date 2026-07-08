import { AppShell } from "@/components/app-shell";
import { UsersBoard } from "@/components/users-board";

export default function UsersPage() {
  return (
    <AppShell activeSubItem="Users">
      <UsersBoard />
    </AppShell>
  );
}
