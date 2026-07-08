"use client";

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";
import { FileText, Upload } from "@/icons";

const detectedFlights = [
  {
    flight: "EK203",
    date: "2026-03-07",
    passengerCount: "198",
    pickupPoints: ["Hilton Hotel", "13", "Marriott International", "81", "Hilton Worldwide", "Hyatt Hotels Corporation", "+1 More"],
  },
  {
    flight: "QR901",
    date: "2026-03-07",
    passengerCount: "431",
    pickupPoints: ["Hilton Hotel", "Marriott International", "Hilton Worldwide", "Hyatt Hotels Corporation", "+3 More"],
  },
  {
    flight: "QR902",
    date: "2026-03-07",
    passengerCount: "375",
    pickupPoints: ["Hilton Hotel", "Marriott International", "Hilton Worldwide", "Hyatt Hotels Corporation", "Hyatt Hotels Corporation"],
  },
  {
    flight: "QR903",
    date: "2026-03-07",
    passengerCount: "221",
    pickupPoints: ["Hilton Hotel", "Marriott International", "Hilton Worldwide", "Hyatt Hotels Corporation", "+12 More"],
  },
];

export function ImportFlightsModal() {
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setFileName(null);
      setDragging(false);
    }
  };

  const takeFiles = (files: FileList | null) => {
    if (files && files[0]) setFileName(files[0].name);
  };

  return (
    <>
      <Button color="secondary" iconLeading={Upload} onClick={() => setOpen(true)}>
        Import
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className={fileName ? "sm:max-w-[980px]" : "sm:max-w-[560px]"}>
          <DialogHeader className="flex-row items-center justify-between gap-4">
            <DialogTitle>Import Flights</DialogTitle>
            <button
              type="button"
              aria-label="Close import flights"
              onClick={() => handleOpenChange(false)}
              className="grid size-8 place-items-center rounded-md text-[#344054] transition duration-100 ease-linear hover:bg-[#f2f4f7]"
            >
              <span className="text-[24px] leading-none">×</span>
            </button>
          </DialogHeader>

          <DialogPanel>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => takeFiles(e.target.files)}
            />

            {fileName ? (
              <div style={{ fontFamily: "var(--font-ui)" }}>
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#d0d5dd] bg-white px-4 py-3">
                  <span className="grid size-8 place-items-center rounded-md bg-[#eff8ff] text-brand">
                    <FileText width={18} height={18} />
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-[#22292f]">
                    {fileName || "flights_march_2026.xlsx"}
                  </p>
                  <span className="text-[14px] font-medium text-[#667085]">6 flights detected</span>
                </div>

                <div className="mt-4 overflow-hidden rounded-lg border border-[#d0d5dd] bg-white">
                  <div className="grid grid-cols-[92px_120px_180px_minmax(360px,1fr)] border-b border-[#eaecf0] bg-[#fcfcfd] px-4 py-3 text-[13px] font-semibold text-[#667085]">
                    <div>Flight</div>
                    <div>Date</div>
                    <div>Passenger Count</div>
                    <div>Pickup Point</div>
                  </div>
                  {detectedFlights.map((flight) => (
                    <div
                      key={flight.flight}
                      className="grid grid-cols-[92px_120px_180px_minmax(360px,1fr)] items-center border-b border-[#eaecf0] px-4 py-3 text-[13px] font-medium text-[#22292f] last:border-b-0"
                    >
                      <div className="font-semibold">{flight.flight}</div>
                      <div>{flight.date}</div>
                      <div>{flight.passengerCount}</div>
                      <div className="flex min-w-0 flex-wrap gap-1.5">
                        {flight.pickupPoints.map((point, index) => (
                          <span
                            key={`${flight.flight}-${point}-${index}`}
                            className="rounded-full bg-[#eef2f6] px-2.5 py-1 text-[12px] font-medium text-[#22292f]"
                          >
                            {point}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  takeFiles(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition duration-100 ease-linear ${
                  dragging
                    ? "border-brand bg-[#eff8ff]"
                    : "border-[#d0d5dd] bg-white hover:bg-[#fcfcfd]"
                }`}
                style={{ fontFamily: "var(--font-ui)" }}
              >
                <span className="grid size-16 place-items-center rounded-full bg-[#f2f4f7] text-[#667085]">
                  <FileText width={26} height={26} />
                </span>
                <p className="mt-5 text-[16px] font-semibold text-[#101828]">
                  Upload Flight Schedule
                </p>
                <p className="mt-2 text-[14px] font-medium leading-6 text-[#667085]">
                  Drop your spreadsheet here or click to browse.
                  <br />
                  Supports .xlsx, .xls, .csv formats.
                </p>

                <span className="mt-6">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      inputRef.current?.click();
                    }}
                  >
                    Choose File
                  </Button>
                </span>
              </div>
            )}
          </DialogPanel>

          <DialogFooter>
            <Button color="secondary" onClick={() => handleOpenChange(false)}>
              Dismiss
            </Button>
            <Button onClick={() => handleOpenChange(false)}>Add Flights</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
