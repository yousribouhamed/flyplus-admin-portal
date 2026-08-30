"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { Dialog, DialogClose, DialogContent, DialogPanel } from "@/components/ui/dialog";
import { SERVICE_COVERAGE, type ServiceCoverage } from "@/data";
import { readServiceCoverage, writeServiceCoverage } from "@/lib/service-coverage-store";
import { ChevronsUpDown, Plus, Search } from "@/icons";

const COLS =
  "grid-cols-[minmax(160px,0.9fr)_minmax(320px,1.8fr)_minmax(160px,1fr)_minmax(130px,0.7fr)_minmax(90px,0.5fr)]";

const columns = ["Setting ID", "Airport", "Location", "Raduis", "Actions"];

export function ServiceCoverageBoard() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [coverage, setCoverage] = useState<ServiceCoverage[]>(SERVICE_COVERAGE);
  const [deleteTarget, setDeleteTarget] = useState<ServiceCoverage | null>(null);

  useEffect(() => setCoverage(readServiceCoverage()), []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coverage.filter(
      (r) =>
        !q ||
        r.airport.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q),
    );
  }, [coverage, query]);

  const removeCoverage = () => {
    if (!deleteTarget) return;
    const nextCoverage = coverage.filter((item) => item.id !== deleteTarget.id);
    setCoverage(nextCoverage);
    writeServiceCoverage(nextCoverage);
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-11 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={18} height={18} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by airport or service type"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus} onClick={() => router.push("/service-coverage/add")}>Add Service Coverage</Button>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[880px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {rows.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No service coverage matches your search.
                </div>
              ) : (
                rows.map((row, index) => (
                  <div
                    key={row.id}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== rows.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="text-[#475467]">{row.type}</Cell>
                    <Cell className="font-semibold">
                      <span className="truncate">{row.airport}</span>
                    </Cell>
                    <Cell className="text-[#475467]">{row.location}</Cell>
                    <Cell>
                      {row.radius}
                      <span className="ml-1 text-brand">KM</span>
                    </Cell>
                    <Cell>
                      <TableActionsMenu
                        label={row.airport}
                        viewHref={`/service-coverage/${row.id}`}
                        onEdit={() => router.push(`/service-coverage/${row.id}/edit`)}
                        onDelete={() => setDeleteTarget(row)}
                      />
                    </Cell>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <TablePagination total={rows.length} itemLabel="service coverage rules" />
      </div>
      <DeleteServiceCoverageModal
        target={deleteTarget}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={removeCoverage}
      />
    </div>
  );
}

function DeleteServiceCoverageModal({
  target,
  open,
  onOpenChange,
  onDelete,
}: {
  target: ServiceCoverage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
              <TrashIcon />
            </span>
            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Remove Service Coverage</h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                Are you sure you want to remove <span className="font-semibold">{target?.airport}</span>? This action cannot be undone.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Cancel</Button>} />
              <Button className="h-10 bg-[#e11d25] text-[14px] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95" onClick={onDelete}>Remove</Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function TrashIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6h18M8 6V4.8C8 3.8 8.8 3 9.8 3h4.4C15.2 3 16 3.8 16 4.8V6M19 6 18.2 19.1A2 2 0 0 1 16.2 21H7.8A2 2 0 0 1 5.8 19.1L5 6M10 11v5M14 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`flex min-h-[64px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
