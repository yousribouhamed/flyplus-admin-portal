import { AppShell } from "@/components/app-shell";
import { TravelAgencyBoard } from "@/components/travel-agency-board";

export default function TravelAgencyPage() {
  return (
    <AppShell activeSubItem="Agencies">
      <TravelAgencyBoard />
    </AppShell>
  );
}
