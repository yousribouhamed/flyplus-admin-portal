"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { type Desk } from "@/data";
import { ChevronLeft, ChevronRight, Plus } from "@/icons";
import { markDeleted } from "@/lib/deleted-records";

const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the desk details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "added an agent to this desk", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the desk location", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the associated airport", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the desk contact details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

const initialAgents = [
  { id: "313551", name: "Ayax Hina", phone: "+971588925582" },
  { id: "355135", name: "Wafa", phone: "+971588925582" },
  { id: "987772", name: "Yousri Bouhamed", phone: "+971588925582" },
];

export function DeskDetailBoard({ desk, deskIndex }: { desk: Desk; deskIndex: number }) {
  const router = useRouter();
  const [agents, setAgents] = useState(initialAgents);
  const [page, setPage] = useState(1);
  const pageSize = 3;
  const pageCount = Math.max(1, Math.ceil(agents.length / pageSize));
  const pageAgents = agents.slice((page - 1) * pageSize, page * pageSize);

  function addAgent() {
    const nextNumber = agents.length + 1;
    setAgents((current) => [
      ...current,
      { id: `100${nextNumber}`, name: `New agent ${nextNumber}`, phone: "+971500000000" },
    ]);
    setPage(Math.ceil((agents.length + 1) / pageSize));
  }

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-[18px] font-semibold text-brand">Desk Details</h1>
          <DetailPageActions
            onEdit={() => router.push(`/desks/${deskIndex}/edit`)}
            deleteTitle="Desk"
            deleteLabel={`Desk ${deskIndex + 1}`}
            onDeleted={() => {
              markDeleted("desk", deskIndex);
              router.push("/desks");
            }}
          />
        </div>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Contact details" value="+971563677404" />
          <Detail label="Number of employees added" value={String(agents.length)} />
          <Detail label="Desk type" value={desk.type.replace("-", "-")} />
          <Detail label="Associated airport" value={desk.airport} />
        </dl>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold text-brand">Agents Working</h2>
          <Button color="secondary" iconLeading={Plus} onClick={addAgent}>Add Agents</Button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-3 items-center rounded-lg bg-[#eceff2]">
              <TableHeader>Agent ID</TableHeader>
              <TableHeader>Agent Name</TableHeader>
              <TableHeader>Contact Number</TableHeader>
            </div>
            <div className="rounded-xl">
              {pageAgents.map((agent, index) => (
                <div
                  key={agent.id}
                  className={`grid grid-cols-3 items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                    index !== pageAgents.length - 1 ? "border-b border-[#d5dde2]" : ""
                  }`}
                >
                  <TableCell>{agent.id}</TableCell>
                  <TableCell>{agent.name}</TableCell>
                  <TableCell>{agent.phone}</TableCell>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <PageButton disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} label="Previous page"><ChevronLeft width={18} height={18} /></PageButton>
          <p className="text-[15px] font-medium text-[#7b869c]">Page <span className="text-[#22292f]">{page}</span> of <span className="text-[#22292f]">{pageCount}</span></p>
          <PageButton disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} label="Next page"><ChevronRight width={18} height={18} /></PageButton>
        </div>
      </section>

      <ActivityLog entries={logs} />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>; }
function TableHeader({ children }: { children: React.ReactNode }) { return <div className="flex h-9 min-w-0 items-center px-3 text-[14px] font-medium text-[#22292f]">{children}</div>; }
function TableCell({ children }: { children: React.ReactNode }) { return <div className="flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">{children}</div>; }
function PageButton({ children, label, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) { return <button type="button" aria-label={label} {...props} className="grid size-10 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40">{children}</button>; }
