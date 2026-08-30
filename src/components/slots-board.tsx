"use client";

import { Fragment, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronDown, ChevronsUpDown, InfoCircle } from "@/icons";

type SlotStatus = "Available" | "Few Left" | "Full";

type AirportSlotSummary = {
  airport: string;
  vehicles: number;
  bagCapacity: number;
  slots: Array<{
    time: string;
    vehicles: number;
    booked: number;
    capacity: number;
    status: SlotStatus;
  }>;
};

const SLOT_SUMMARIES: AirportSlotSummary[] = [
  {
    airport: "King Abdulaziz International Airport",
    vehicles: 24,
    bagCapacity: 248,
    slots: [
      { time: "08:00 - 10:00", vehicles: 9, booked: 9, capacity: 24, status: "Available" },
      { time: "10:00 - 12:00", vehicles: 7, booked: 12, capacity: 18, status: "Few Left" },
      { time: "12:00 - 14:00", vehicles: 4, booked: 14, capacity: 14, status: "Full" },
      { time: "14:00 - 16:00", vehicles: 7, booked: 8, capacity: 15, status: "Available" },
      { time: "16:00 - 18:00", vehicles: 3, booked: 10, capacity: 12, status: "Few Left" },
    ],
  },
  {
    airport: "King Khalid International Airport",
    vehicles: 19,
    bagCapacity: 201,
    slots: [
      { time: "08:00 - 10:00", vehicles: 6, booked: 8, capacity: 16, status: "Available" },
      { time: "10:00 - 12:00", vehicles: 5, booked: 11, capacity: 15, status: "Few Left" },
      { time: "12:00 - 14:00", vehicles: 3, booked: 12, capacity: 12, status: "Full" },
      { time: "14:00 - 16:00", vehicles: 5, booked: 7, capacity: 14, status: "Available" },
    ],
  },
  {
    airport: "King Fahd International Airport",
    vehicles: 14,
    bagCapacity: 148,
    slots: [
      { time: "08:00 - 10:00", vehicles: 5, booked: 6, capacity: 14, status: "Available" },
      { time: "10:00 - 12:00", vehicles: 4, booked: 9, capacity: 12, status: "Few Left" },
      { time: "12:00 - 14:00", vehicles: 2, booked: 10, capacity: 10, status: "Full" },
      { time: "14:00 - 16:00", vehicles: 3, booked: 4, capacity: 9, status: "Available" },
    ],
  },
  {
    airport: "Prince Mohammad Bin Abdulaziz Airport",
    vehicles: 11,
    bagCapacity: 112,
    slots: [
      { time: "08:00 - 10:00", vehicles: 4, booked: 5, capacity: 12, status: "Available" },
      { time: "10:00 - 12:00", vehicles: 3, booked: 8, capacity: 10, status: "Few Left" },
      { time: "12:00 - 14:00", vehicles: 2, booked: 8, capacity: 8, status: "Full" },
      { time: "14:00 - 16:00", vehicles: 2, booked: 3, capacity: 7, status: "Available" },
    ],
  },
];

const COLS = "grid-cols-[minmax(300px,1.5fr)_minmax(150px,0.7fr)_minmax(190px,0.8fr)_minmax(230px,0.9fr)]";
const SLOT_COLS = "grid-cols-[minmax(180px,1fr)_minmax(180px,0.8fr)_minmax(230px,1fr)_minmax(150px,0.7fr)]";

export function SlotsBoard() {
  const router = useRouter();
  const [expandedAirport, setExpandedAirport] = useState<string | null>(null);

  function toggleAirport(airport: string) {
    setExpandedAirport((current) => current === airport ? null : airport);
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLDivElement>, airport: string) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleAirport(airport);
  }

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            <HeaderCell>Airport</HeaderCell>
            <HeaderCell>Total Vehicle</HeaderCell>
            <HeaderCell>Total Bag Capacity</HeaderCell>
            <HeaderCell>Actions</HeaderCell>
          </div>

          <div>
            {SLOT_SUMMARIES.map((row, index) => {
              const isExpanded = expandedAirport === row.airport;
              const panelId = `slots-${index}`;

              return (
                <Fragment key={row.airport}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleAirport(row.airport)}
                    onKeyDown={(event) => handleRowKeyDown(event, row.airport)}
                    className={`grid w-full cursor-pointer ${COLS} items-center outline-none transition duration-100 ease-linear hover:bg-primary_hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset ${
                      !isExpanded && index !== SLOT_SUMMARIES.length - 1 ? "border-b border-secondary" : ""
                    } ${isExpanded ? "bg-secondary" : ""}`}
                  >
                    <Cell className="font-semibold">{row.airport}</Cell>
                    <Cell>{row.vehicles}</Cell>
                    <Cell>{row.bagCapacity} bags</Cell>
                    <Cell className="justify-end">
                      <span className="grid size-9 place-items-center rounded-lg text-primary" aria-hidden="true">
                        <ChevronDown width={18} height={18} className={`transition duration-100 ease-linear ${isExpanded ? "rotate-180" : ""}`} />
                      </span>
                    </Cell>
                  </div>

                  {isExpanded && (
                    <SlotDetails
                      id={panelId}
                      summary={row}
                      onViewConfiguration={() => router.push(`/agent-management/slots/${airportSlug(row.airport)}`)}
                    />
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <TablePagination total={SLOT_SUMMARIES.length} itemLabel="airports" />
    </div>
  );
}

function airportSlug(airport: string) {
  return airport.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function SlotDetails({ id, summary, onViewConfiguration }: { id: string; summary: AirportSlotSummary; onViewConfiguration: () => void }) {
  return (
    <section id={id} aria-label={`Time slots for ${summary.airport}`} className="border-b border-[#d5dde2] bg-[#f9fafb] px-4 pb-4">
      <div className="overflow-hidden rounded-lg border border-[#d5dde2] bg-white">
        <div className={`grid ${SLOT_COLS} items-center bg-[#f2f4f7]`}>
          <SlotHeaderCell>Time Slot</SlotHeaderCell>
          <SlotHeaderCell>Vehicles Available</SlotHeaderCell>
          <SlotHeaderCell>Bags (Booked / Capacity)</SlotHeaderCell>
          <SlotHeaderCell>Slot Status</SlotHeaderCell>
        </div>

        {summary.slots.map((slot, index) => (
          <div key={`${slot.time}-${index}`} className={`grid ${SLOT_COLS} items-center ${index !== summary.slots.length - 1 ? "border-b border-secondary" : ""}`}>
            <SlotCell>{slot.time}</SlotCell>
            <SlotCell>{slot.vehicles}</SlotCell>
            <SlotCell>
              <span>{slot.booked}/{slot.capacity}</span>
              <CapacityTooltip booked={slot.booked} capacity={slot.capacity} />
            </SlotCell>
            <SlotCell><SlotStatusBadge status={slot.status} /></SlotCell>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
        <Button color="secondary" onClick={onViewConfiguration}>View Configuration</Button>
      </div>
    </section>
  );
}

function CapacityTooltip({ booked, capacity }: { booked: number; capacity: number }) {
  const remaining = Math.max(0, capacity - booked);
  return (
    <Tooltip>
      <TooltipTrigger
        render={<button type="button" aria-label="Explain bag capacity" onClick={(event) => event.stopPropagation()} className="text-fg-quaternary transition duration-100 ease-linear hover:text-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" />}
      >
        <InfoCircle width={15} height={15} />
      </TooltipTrigger>
      <TooltipPopup className="max-w-[260px] px-2 py-1.5" side="top">
        {booked} bags booked out of {capacity}. {remaining === 0 ? "This slot is at capacity." : `${remaining} bag spaces remain.`}
      </TooltipPopup>
    </Tooltip>
  );
}

function SlotStatusBadge({ status }: { status: SlotStatus }) {
  const tone = status === "Available" ? "On Track" : status === "Few Left" ? "At Risk" : "Critical";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-primary">
      {children}
      {typeof children === "string" && <ChevronsUpDown width={16} height={16} className="text-fg-quaternary" />}
    </div>
  );
}

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex min-h-[58px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-primary ${className}`}>{children}</div>;
}

function SlotHeaderCell({ children }: { children: ReactNode }) {
  return <div className="flex h-10 min-w-0 items-center px-3 text-[13px] font-semibold text-[#475467]">{children}</div>;
}

function SlotCell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[48px] min-w-0 items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#22292f]">{children}</div>;
}
