"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { Dialog, DialogClose, DialogContent, DialogPanel } from "@/components/ui/dialog";
import { INCIDENTS, type Incident } from "@/data";
import { readIncidents, writeIncidents } from "@/lib/incident-store";
import {
  Calendar,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(130px,0.9fr)_minmax(180px,1.05fr)_minmax(180px,1.05fr)_minmax(170px,0.95fr)_minmax(150px,0.85fr)_minmax(170px,0.95fr)_minmax(150px,0.8fr)_minmax(90px,0.5fr)]";

const columns = [
  "ID",
  "Type",
  "Related to",
  "User",
  "Status",
  "Date",
  "Severity",
  "Actions",
];

function StatusTabs() {
  const tabs = ["All", "New", "Open", "In Progress", "Closed", "On Hold"];

  return (
    <Tabs defaultSelectedKey="All" className="w-fit shrink-0">
      <Tabs.List
        type="button-minimal"
        aria-label="Filter incidents by status"
        className="w-fit self-start"
      >
        {tabs.map((tab) => (
          <Tabs.Item key={tab} id={tab}>
            {tab}
          </Tabs.Item>
        ))}
      </Tabs.List>
    </Tabs>
  );
}

export function IncidentsTable() {
  const router = useRouter();
  const [incidents, setIncidents] = useState(() => INCIDENTS.map((incident, sourceIndex) => ({ incident, sourceIndex })));
  const [deleteTarget, setDeleteTarget] = useState<{ incident: Incident; sourceIndex: number } | null>(null);

  useEffect(() => {
    setIncidents(readIncidents().map((incident, sourceIndex) => ({ incident, sourceIndex })));
  }, []);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              placeholder="Search by incident name or ID"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>
          <Button iconLeading={Plus} onClick={() => router.push("/incidents/add")}>Add Incident</Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3">
          <StatusTabs />
          <button className="flex h-10 w-full items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] sm:w-[220px]">
            <span>Date range</span>
            <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((label) => (
              <HeaderCell key={label}>
                <span>{label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {incidents.map(({ incident, sourceIndex }, index) => (
              <div
                key={`${incident.date}-${index}`}
                className={`grid w-full ${COLS} items-center ${
                  index !== incidents.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <Cell>{incident.id}</Cell>
                <Cell>{incident.type}</Cell>
                <Cell>
                  <div className="leading-[1.35]">
                    <p>
                      ID: <span className="text-[#7f93a4]">{incident.relatedId}</span>
                    </p>
                    <p>
                      Type: <span className="text-[#7f93a4]">{incident.relatedType}</span>
                    </p>
                  </div>
                </Cell>
                <Cell>{incident.user}</Cell>
                <Cell>
                  <StatusBadge tone={incident.active ? "On Track" : "Critical"}>
                    {incident.active ? "Active" : "Inactive"}
                  </StatusBadge>
                </Cell>
                <Cell>{incident.date}</Cell>
                <Cell>{incident.severity}</Cell>
                <Cell>
                  <TableActionsMenu
                    label={`${incident.id}-${sourceIndex}`}
                    viewHref={`/incidents/${sourceIndex}`}
                    onEdit={() => router.push(`/incidents/${sourceIndex}/edit`)}
                    onDelete={() => setDeleteTarget({ incident, sourceIndex })}
                  />
                </Cell>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TablePagination total={incidents.length} itemLabel="incidents" />
      <DeleteIncidentModal
        target={deleteTarget?.incident ?? null}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={() => {
          if (!deleteTarget) return;
          setIncidents((current) => {
            const next = current.filter((row) => row.sourceIndex !== deleteTarget.sourceIndex);
            writeIncidents(next.map((row) => row.incident));
            return next.map((row, sourceIndex) => ({ ...row, sourceIndex }));
          });
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

function DeleteIncidentModal({
  target,
  open,
  onOpenChange,
  onDelete,
}: {
  target: Incident | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]"><TrashIcon /></span>
            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Delete Incident</h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">Are you sure you want to delete <span className="font-semibold">{target?.type}</span>? This action cannot be undone.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Cancel</Button>} />
              <Button className="h-10 bg-[#e11d25] text-[14px] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95" onClick={onDelete}>Delete</Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function TrashIcon() {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6h18M8 6V4.8C8 3.8 8.8 3 9.8 3h4.4C15.2 3 16 3.8 16 4.8V6M19 6 18.2 19.1A2 2 0 0 1 16.2 21H7.8A2 2 0 0 1 5.8 19.1L5 6M10 11v5M14 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}
