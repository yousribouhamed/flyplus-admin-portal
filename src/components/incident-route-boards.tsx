"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { EditIncidentBoard } from "@/components/edit-incident-board";
import { IncidentDetailBoard } from "@/components/incident-detail-board";
import { INCIDENTS, type Incident } from "@/data";
import { readIncidents } from "@/lib/incident-store";

export function IncidentDetailRouteBoard({ incidentIndex }: { incidentIndex: number }) {
  const state = useIncidentRecord(incidentIndex);
  if (!state.ready) return <LoadingIncident />;
  if (!state.incident) return <MissingIncident />;
  return <IncidentDetailBoard incident={state.incident} incidentIndex={incidentIndex} />;
}

export function EditIncidentRouteBoard({ incidentIndex }: { incidentIndex: number }) {
  const state = useIncidentRecord(incidentIndex);
  if (!state.ready) return <LoadingIncident />;
  if (!state.incident) return <MissingIncident />;
  return <EditIncidentBoard incident={state.incident} incidentIndex={incidentIndex} />;
}

function useIncidentRecord(incidentIndex: number) {
  const initialIncident = INCIDENTS[incidentIndex] ?? null;
  const [incident, setIncident] = useState<Incident | null>(initialIncident);
  const [ready, setReady] = useState(Boolean(initialIncident));

  useEffect(() => {
    setIncident(readIncidents()[incidentIndex] ?? null);
    setReady(true);
  }, [incidentIndex]);

  return { incident, ready };
}

function LoadingIncident() {
  return <p className="py-10 text-[14px] font-medium text-[#667085]">Loading incident...</p>;
}

function MissingIncident() {
  const router = useRouter();
  return (
    <section className="grid gap-4 rounded-xl border border-[#d5dde2] bg-white p-6">
      <div>
        <h1 className="text-[18px] font-semibold text-[#101828]">Incident not found</h1>
        <p className="mt-2 text-[14px] font-medium text-[#667085]">This incident may have been deleted in another session.</p>
      </div>
      <Button className="w-fit" onClick={() => router.push("/incidents")}>Back to Incidents</Button>
    </section>
  );
}
