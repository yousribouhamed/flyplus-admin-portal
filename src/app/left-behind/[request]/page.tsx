import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { LeftBehindDetailBoard } from "@/components/left-behind-detail-board";
import { LEFT_BEHIND_REQUESTS } from "@/data";

interface LeftBehindDetailPageProps {
  params: Promise<{ request: string }>;
}

function requestKey(customer: string, index: number) {
  return `left-behind-${index}-${customer.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export default async function LeftBehindDetailPage({ params }: LeftBehindDetailPageProps) {
  const { request: requestParam } = await params;
  const decodedKey = decodeURIComponent(requestParam);
  const request = LEFT_BEHIND_REQUESTS.find((item, index) => requestKey(item.customer, index) === decodedKey);

  if (!request) {
    notFound();
  }

  return (
    <AppShell
      activeSubItem="Left Behind"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Left Behind", href: "/left-behind" },
        { label: "Request Details" },
      ]}
    >
      <LeftBehindDetailBoard request={request} />
    </AppShell>
  );
}
