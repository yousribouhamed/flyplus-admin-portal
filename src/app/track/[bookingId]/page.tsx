import { notFound } from "next/navigation";
import { TrackingFlowBoard } from "@/components/tracking-flow-board";
import { LEFT_BEHIND_REQUESTS } from "@/data";

export default async function TrackingPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const decoded = decodeURIComponent(bookingId);
  const request = LEFT_BEHIND_REQUESTS.find((item) => item.bookingId === decoded);

  if (!request) notFound();

  return <TrackingFlowBoard request={request} />;
}
