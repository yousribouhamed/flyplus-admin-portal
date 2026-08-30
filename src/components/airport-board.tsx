"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { AIRPORTS } from "@/data/airports";
import { readAirports, writeAirports } from "@/lib/airport-store";
import { StatusBadge } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { ChevronsUpDown, Plus, Search } from "@/icons";

const columns = ["Airport", "Contact Details", "City", "Buffer Time", "Number of Employees", "Status"];
const COLS = "grid-cols-[minmax(240px,1.3fr)_minmax(180px,1fr)_minmax(130px,0.7fr)_minmax(130px,0.7fr)_minmax(180px,0.9fr)_minmax(130px,0.7fr)_minmax(90px,0.4fr)]";

export function AirportBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<"all" | "active" | "inactive">("all");
  const [query, setQuery] = useState("");
  const [airports, setAirports] = useState(AIRPORTS);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const rows = useMemo(() => {
    const term = query.toLowerCase().trim();
    return airports.filter((airport) => (tab === "all" || airport.status === tab) && (!term || `${airport.name} ${airport.city} ${airport.contact}`.toLowerCase().includes(term)));
  }, [airports, query, tab]);

  useEffect(() => {
    setAirports(readAirports());
  }, []);

  const removeAirport = (name: string | null) => {
    if (!name) return;
    setAirports((current) => {
      const updated = current.filter((airport) => airport.name !== name);
      writeAirports(updated);
      return updated;
    });
    setDeleteTarget(null);
  };

  return <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset"><Search width={16} height={16} className="text-[#98a2b3]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by airport name, code, or city" className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:text-[#98a2b3]" /></div>
      <Button iconLeading={Plus} onClick={() => router.push("/airport/add")}>Add Airport</Button>
    </div>
    <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as typeof tab)} className="w-fit"><Tabs.List type="button-minimal" aria-label="Airport status"><Tabs.Item id="all">All</Tabs.Item><Tabs.Item id="active">Active</Tabs.Item><Tabs.Item id="inactive">Inactive</Tabs.Item></Tabs.List></Tabs>
    <div className="overflow-x-auto"><div className="min-w-[1120px]"><div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>{columns.map((column) => <HeaderCell key={column}><span>{column}</span><ChevronsUpDown width={16} height={16} className="text-[#859bab]" /></HeaderCell>)}<HeaderCell>Actions</HeaderCell></div><div className="rounded-xl">{rows.length ? rows.map((airport, index) => <div key={airport.name} className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${index !== rows.length - 1 ? "border-b border-[#d5dde2]" : ""}`}><Cell className="font-semibold"><span className="truncate">{airport.name}</span></Cell><Cell className="text-[#475467]">{airport.contact}</Cell><Cell>{airport.city}</Cell><Cell>{airport.buffer}</Cell><Cell>{airport.employees}</Cell><Cell><StatusBadge tone={airport.status === "active" ? "On Track" : "Critical"}>{airport.status === "active" ? "Active" : "Inactive"}</StatusBadge></Cell><Cell><TableActionsMenu label={airport.name} viewHref={`/airport/${encodeURIComponent(airport.name)}`} onDelete={() => setDeleteTarget(airport.name)} /></Cell></div>) : <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">No airports match your filters.</div>}</div></div></div>
    <TablePagination total={rows.length} itemLabel="airports" />
    <DeleteConfirmationModal title="Airport" label={deleteTarget ?? ""} open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }} onDelete={() => removeAirport(deleteTarget)} />
  </div>;
}

function HeaderCell({ children }: { children: ReactNode }) { return <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">{children}</div>; }
function Cell({ children, className = "" }: { children: ReactNode; className?: string }) { return <div className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}>{children}</div>; }
