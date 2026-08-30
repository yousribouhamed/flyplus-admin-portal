"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { Dialog, DialogClose, DialogContent, DialogPanel } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { TablePagination } from "@/components/table-pagination";
import { ACTIVITY_LOGS, AIRLINE_LINKS, type AirlineLink } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ExternalLink,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(200px,1.4fr)_minmax(150px,0.9fr)_minmax(180px,1fr)_minmax(170px,1fr)_minmax(110px,0.6fr)]";

const columns = [
  "Airline Name",
  "IATA Code",
  "Instruction Link (URL)",
  "Last Updated",
  "Actions",
];

function AirlinesTable({ airlines, onEdit, onDelete }: { airlines: AirlineLink[]; onEdit: (airline: AirlineLink) => void; onDelete: (airline: AirlineLink) => void }) {
  return (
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
            {airlines.map((airline, index) => (
              <div
                key={airline.iata}
                className={`relative grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                  index !== airlines.length - 1
                    ? "border-b border-[#d5dde2]"
                    : ""
                }`}
              >
                <Cell className="font-semibold">{airline.name}</Cell>
                <Cell>{airline.iata}</Cell>
                <Cell>
                  <a
                    href={airline.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${airline.name} instructions`}
                    className="grid size-8 place-items-center rounded-md text-brand ring-1 ring-inset ring-[#d0d5dd] transition duration-100 ease-linear hover:bg-[#eff8ff]"
                  >
                    <ExternalLink width={16} height={16} />
                  </a>
                </Cell>
                <Cell className="text-[#475467]">{airline.lastUpdated}</Cell>
                <Cell>
                  <TableActionsMenu label={airline.name} onEdit={() => onEdit(airline)} onDelete={() => onDelete(airline)} />
                </Cell>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TablePagination total={airlines.length} itemLabel="airlines" />
    </div>
  );
}

function LogsPanel() {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <h2 className="text-[16px] font-semibold text-brand">Logs</h2>
      <ul className="mt-3 flex flex-col">
        {ACTIVITY_LOGS.map((log, index) => (
          <li
            key={index}
            className={`flex items-center gap-3 py-3 ${
              index !== ACTIVITY_LOGS.length - 1 ? "border-b border-[#f2f4f7]" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={log.avatar}
              alt={log.user}
              className="size-8 shrink-0 rounded-full object-cover"
            />
            <p className="min-w-0 flex-1 truncate text-[14px] text-[#344054]">
              <span className="font-semibold text-[#101828]">{log.user}</span>{" "}
              <span className="text-[#667085]">{log.action}</span>{" "}
              <span className="font-medium">{log.target}</span>
            </p>
            <span className="shrink-0 text-[13px] text-[#98a2b3]">{log.time}</span>
            <TableActionsMenu label={log.target} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AirlinesBoard() {
  const [airlines, setAirlines] = useState(AIRLINE_LINKS);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const [formTarget, setFormTarget] = useState<AirlineLink | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AirlineLink | null>(null);
  const filteredAirlines = useMemo(() => { const term = query.trim().toLowerCase(); return airlines.filter((airline) => !term || airline.name.toLowerCase().includes(term) || airline.iata.toLowerCase().includes(term)); }, [airlines, query]);
  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by airline name or IATA code"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>

        <Button iconLeading={Plus} onClick={() => router.push("/airlines/add")}>Add Airline Link</Button>
      </div>

      <AirlinesTable airlines={filteredAirlines} onEdit={setFormTarget} onDelete={setDeleteTarget} />
      <LogsPanel />
      <AirlineFormModal target={formTarget} onOpenChange={(open) => { if (!open) setFormTarget(null); }} onDelete={() => { if (formTarget) setDeleteTarget(formTarget); setFormTarget(null); }} onSave={(airline) => { setAirlines((current) => current.map((item) => item.iata === formTarget?.iata ? airline : item)); setFormTarget(null); }} />
      <DeleteConfirmationModal title="Airline Link" label={deleteTarget?.name ?? ""} open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }} onDelete={() => { setAirlines((current) => current.filter((airline) => airline.iata !== deleteTarget?.iata)); setDeleteTarget(null); }} />
    </div>
  );
}

function AirlineFormModal({ target, onOpenChange, onDelete, onSave }: { target: AirlineLink | null; onOpenChange: (open: boolean) => void; onDelete: () => void; onSave: (airline: AirlineLink) => void }) {
  const [name, setName] = useState(""); const [iata, setIata] = useState(""); const [url, setUrl] = useState("");
  const open = Boolean(target);
  const isEdit = true;
  useEffect(() => { if (!open) return; setName(target?.name ?? ""); setIata(target?.iata ?? ""); setUrl(target?.url ?? ""); }, [open, target]);
  const validUrl = /^https?:\/\/.+/.test(url.trim());
  const valid = /^[A-Za-z0-9]{2,3}$/.test(iata.trim()) && validUrl;
  const sync = (nextOpen: boolean) => { if (!nextOpen) onOpenChange(false); };
  return <Dialog open={open} onOpenChange={sync}><DialogContent className="max-w-[620px] rounded-2xl p-0" showCloseButton><DialogPanel className="p-6" scrollFade={false}><div className="grid gap-5"><h2 className="text-[19px] font-semibold text-[#101828]">{isEdit ? "Edit Airline Details" : "Add Airline Details"}</h2><div className="grid gap-5 sm:grid-cols-2"><Field><FieldLabel>Airline Name</FieldLabel><Input size="lg" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter airline name" /></Field><Field><FieldLabel>IATA Code<span className="text-destructive">*</span></FieldLabel><Input size="lg" value={iata} onChange={(event) => setIata(event.target.value.toUpperCase())} placeholder="Enter IATA code" maxLength={3} /></Field></div><Field><FieldLabel>Redirect URL<span className="text-destructive">*</span></FieldLabel><Input size="lg" type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" /></Field>{url && !validUrl && <p className="text-[13px] font-medium text-destructive">Enter a valid URL beginning with http:// or https://.</p>}<div className="grid gap-3 sm:grid-cols-3"><Button className="h-10 bg-[#e11d25] text-white ring-1 ring-[#b91c1c] ring-inset hover:bg-[#c91820] hover:brightness-100" onClick={onDelete}>Delete</Button><DialogClose render={<Button color="secondary" className="h-10">Dismiss</Button>} /><Button className="h-10" disabled={!valid} onClick={() => onSave({ name: name.trim() || iata.trim(), iata: iata.trim(), url: url.trim(), lastUpdated: "Just now" })}>{isEdit ? "Save Changes" : "Add"}</Button></div></div></DialogPanel></DialogContent></Dialog>;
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
      className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
