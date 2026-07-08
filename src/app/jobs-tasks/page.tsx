import { AppShell } from "@/components/app-shell";
import { JobsTasksTable } from "@/components/jobs-tasks-table";

export default function JobsTasksPage() {
  return (
    <AppShell activeSubItem="Jobs & Tasks">
      <JobsTasksTable />
    </AppShell>
  );
}
