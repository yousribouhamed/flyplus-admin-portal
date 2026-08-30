"use client";

import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DatePicker({
  value,
  onValueChange,
  placeholder = "DD/MM/YYYY",
  ariaLabel = "Date",
  className,
  isDisabled = false,
}: {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  isDisabled?: boolean;
}) {
  const selectedDate = parseDate(value);

  return (
    <Popover>
      <PopoverTrigger
        aria-label={ariaLabel}
        disabled={isDisabled}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg bg-background px-3 text-left text-sm font-medium text-primary shadow-xs/5 ring-1 ring-border-primary ring-inset outline-none transition duration-100 ease-linear hover:bg-primary_hover focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        <span className={selectedDate ? undefined : "text-placeholder"}>
          {selectedDate ? selectedDate.toLocaleDateString("en-GB") : placeholder}
        </span>
        <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
      </PopoverTrigger>
      <PopoverPopup align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => onValueChange(date ? formatValue(date) : "")}
        />
      </PopoverPopup>
    </Popover>
  );
}
