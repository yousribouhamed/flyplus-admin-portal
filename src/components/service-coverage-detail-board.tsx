"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { SERVICE_COVERAGE, type ServiceCoverage } from "@/data";
import { deleteServiceCoverage, readServiceCoverage } from "@/lib/service-coverage-store";

const auditLog: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the service coverage radius", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "updated the service type", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the in-city radius", timestamp: "Feb 22, 2026 · 11:10 AM", category: "location" },
  { actor: "Christina", action: "created this service coverage rule", timestamp: "Feb 21, 2026 · 4:45 PM", category: "contact" },
];

export function ServiceCoverageDetailBoard({ coverageId }: { coverageId: string }) {
  const router = useRouter();
  const [coverage, setCoverage] = useState<ServiceCoverage | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCoverage(
      readServiceCoverage().find((item) => item.id === coverageId) ??
        SERVICE_COVERAGE.find((item) => item.id === coverageId) ??
        null,
    );
    setReady(true);
  }, [coverageId]);

  if (!ready) {
    return <p className="py-10 text-[14px] font-medium text-[#667085]">Loading service coverage...</p>;
  }

  if (!coverage) {
    return (
      <section className="grid gap-4 rounded-xl border border-[#d5dde2] bg-white p-6">
        <div>
          <h1 className="text-[18px] font-semibold text-[#101828]">Service coverage not found</h1>
          <p className="mt-2 text-[14px] font-medium text-[#667085]">This coverage may have been removed in another session.</p>
        </div>
        <Button className="w-fit" onClick={() => router.push("/service-coverage")}>Back to Service Coverage</Button>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[18px] font-semibold text-brand">Service Coverage Details</h1>
          <DetailPageActions
            onEdit={() => router.push(`/service-coverage/${coverage.id}/edit`)}
            deleteTitle="Service Coverage"
            deleteLabel={coverage.location}
            onDeleted={() => {
              deleteServiceCoverage(coverage.id);
              router.push("/service-coverage");
            }}
          />
        </div>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <Detail label="Airport" value={coverage.airport} />
          <Detail label="Service Type" value={coverage.serviceType} />
          <Detail label="In-City Radius (KM)" value={`${coverage.inCityRadius} KM`} />
          <Detail label="Service Coverage Radius (KM)" value={`${coverage.radius} KM`} />
        </dl>
      </section>
      <ActivityLog entries={auditLog} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt>
      <dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd>
    </div>
  );
}
