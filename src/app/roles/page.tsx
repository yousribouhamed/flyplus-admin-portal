import { AppShell } from "@/components/app-shell";
import { RolesBoard } from "@/components/roles-board";

export default function RolesPage() {
  return (
    <AppShell activeSubItem="Roles">
      <RolesBoard />
    </AppShell>
  );
}
