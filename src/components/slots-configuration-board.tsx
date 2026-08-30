"use client";

import { useState, type ReactNode } from "react";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Button } from "@/components/base/button";
import { Badge } from "@/components/ui/badge";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { InfoCircle } from "@/icons";

type BufferRule = {
  service: "Pickup" | "Delivery";
  inCity: number;
  inProvince: number;
  outOfProvince: number;
};

const INITIAL_RULES: BufferRule[] = [
  { service: "Pickup", inCity: 60, inProvince: 90, outOfProvince: 102 },
  { service: "Delivery", inCity: 30, inProvince: 60, outOfProvince: 90 },
];

const INITIAL_BOOKING_CAP = 39;
const INITIAL_ALLOW_OVERSIZED_BAGS = false;
const INITIAL_NOTE = "Lorem Ipsum";

const activityEntries: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the daily booking cap", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Ayax", action: "updated the pickup buffer times", timestamp: "Feb 22, 2026 · 4:15 PM", category: "update" },
  { actor: "Christina", action: "reviewed oversized baggage handling", timestamp: "Feb 21, 2026 · 11:05 AM", category: "assignment" },
];

const AIRPORT_LABELS: Record<string, string> = {
  "king-abdulaziz-international-airport": "Jeddah Airport (JED)",
  "king-khalid-international-airport": "King Khalid International Airport (RUH)",
  "king-fahd-international-airport": "King Fahd International Airport (DMM)",
  "prince-mohammad-bin-abdulaziz-airport": "Prince Mohammad Bin Abdulaziz Airport (MED)",
};

export function SlotsConfigurationBoard({ airportSlug }: { airportSlug: string }) {
  const [isEditing, setIsEditing] = useState(false);
  const [rules, setRules] = useState(INITIAL_RULES);
  const [dailyBookingCap, setDailyBookingCap] = useState(INITIAL_BOOKING_CAP);
  const [allowOversizedBags, setAllowOversizedBags] = useState(INITIAL_ALLOW_OVERSIZED_BAGS);
  const [note, setNote] = useState(INITIAL_NOTE);
  const [editSnapshot, setEditSnapshot] = useState({
    rules: INITIAL_RULES,
    dailyBookingCap: INITIAL_BOOKING_CAP,
    allowOversizedBags: INITIAL_ALLOW_OVERSIZED_BAGS,
    note: INITIAL_NOTE,
  });
  const airport = AIRPORT_LABELS[airportSlug] ?? "Jeddah Airport (JED)";

  function updateRule(index: number, key: keyof Omit<BufferRule, "service">, value: number) {
    setRules((current) => current.map((rule, ruleIndex) => ruleIndex === index ? { ...rule, [key]: value } : rule));
  }

  function cancelEditing() {
    setRules(editSnapshot.rules);
    setDailyBookingCap(editSnapshot.dailyBookingCap);
    setAllowOversizedBags(editSnapshot.allowOversizedBags);
    setNote(editSnapshot.note);
    setIsEditing(false);
  }

  function toggleEditing() {
    if (isEditing) {
      setIsEditing(false);
      return;
    }

    setEditSnapshot({
      rules: rules.map((rule) => ({ ...rule })),
      dailyBookingCap,
      allowOversizedBags,
      note,
    });
    setIsEditing(true);
  }

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[18px] font-semibold text-brand">Slots+ Configuration</h1>
          <div className="flex items-center gap-2">
            {isEditing && <Button color="secondary" onClick={cancelEditing}>Cancel</Button>}
            <Button onClick={toggleEditing}>{isEditing ? "Save Changes" : "Edit"}</Button>
          </div>
        </div>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Definition label="Airport" value={airport} />
          <Definition label="Total vehicles" value="7" />
          <Definition
            label={<LabelWithTooltip label="Maximum baggage capacity" tooltip="Total capacity is dependent on the vehicles assigned to this airport." />}
            value="7 bags"
          />
        </dl>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#d5dde2] bg-white">
        <div className="px-5 pt-5 pb-4">
          <h2 className="flex items-center gap-1.5 text-[18px] font-semibold text-brand">
            Buffer Time Rules
            <span className="text-[14px] font-medium text-[#7890a5]">(minutes)</span>
            <InfoTooltip label="Buffer time creates a safe operating window between bookings." />
          </h2>
          <p className="mt-1 text-[13px] text-[#667085]">Minimum preparation time required between bookings by service area.</p>
        </div>

        <div className="overflow-x-auto px-5 pb-5">
          <div className="min-w-[680px] overflow-hidden rounded-lg border border-[#d5dde2]">
            <div className="grid grid-cols-[1.1fr_repeat(3,minmax(140px,1fr))] bg-[#eceff2]">
              <TableHeader>Service Type</TableHeader>
              <TableHeader><LabelWithTooltip label="In-City" tooltip="Trips that remain within the airport city." /></TableHeader>
              <TableHeader><LabelWithTooltip label="In-Province" tooltip="Trips outside the city but within the same province." /></TableHeader>
              <TableHeader><LabelWithTooltip label="Out-of-Province" tooltip="Trips that cross provincial boundaries." /></TableHeader>
            </div>
            {rules.map((rule, index) => (
              <div key={rule.service} className={`grid grid-cols-[1.1fr_repeat(3,minmax(140px,1fr))] items-center bg-white transition duration-100 ease-linear hover:bg-[#fcfcfd] ${index === 0 ? "border-b border-[#d5dde2]" : ""}`}>
                <TableCell className="font-semibold">{rule.service}</TableCell>
                <RuleValue isEditing={isEditing} value={rule.inCity} onChange={(value) => updateRule(index, "inCity", value)} />
                <RuleValue isEditing={isEditing} value={rule.inProvince} onChange={(value) => updateRule(index, "inProvince", value)} />
                <RuleValue isEditing={isEditing} value={rule.outOfProvince} onChange={(value) => updateRule(index, "outOfProvince", value)} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Booking Rules</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="grid content-start gap-6">
            <div>
              <LabelWithTooltip label="Daily Booking Cap" tooltip="Limits the total number of bookings allowed per day." />
              {isEditing ? (
                <Input className="mt-2 max-w-[180px]" size="lg" type="number" min={0} value={dailyBookingCap} onChange={(event) => setDailyBookingCap(Math.max(0, Number(event.target.value)))} />
              ) : (
                <p className="mt-2 text-[16px] font-semibold text-[#22292f]">{dailyBookingCap} bookings</p>
              )}
            </div>

            <div className="border-t border-[#eaecf0] pt-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <LabelWithTooltip label="Allow Oversized Bags" tooltip="Oversized bags count as 1.5 to 2 regular bags based on size." />
                  <p className="mt-1 text-[13px] text-[#667085]">Include oversized baggage in slot capacity calculations.</p>
                </div>
                {isEditing ? (
                  <Switch checked={allowOversizedBags} onCheckedChange={setAllowOversizedBags} aria-label="Allow oversized bags" />
                ) : (
                  <Badge variant={allowOversizedBags ? "success" : "error"} size="lg">
                    {allowOversizedBags ? "Allowed" : "Not allowed"}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div>
            {isEditing ? (
              <Field>
                <FieldLabel>Note / Special Handling</FieldLabel>
                <Textarea value={note} onChange={(event) => setNote(event.target.value)} className="min-h-[120px]" />
              </Field>
            ) : (
              <Definition label="Note / Special Handling" value={note || "No special handling instructions"} />
            )}
          </div>
        </div>
      </section>

      <ActivityLog entries={activityEntries} />
    </div>
  );
}

function Definition({ label, value }: { label: ReactNode; value: string }) {
  return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>;
}

function LabelWithTooltip({ label, tooltip }: { label: string; tooltip: string }) {
  return <span className="inline-flex items-center gap-1.5">{label}<InfoTooltip label={tooltip} /></span>;
}

function InfoTooltip({ label }: { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<button type="button" aria-label={label} className="text-fg-quaternary transition duration-100 ease-linear hover:text-fg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" />}>
        <InfoCircle width={15} height={15} />
      </TooltipTrigger>
      <TooltipPopup side="top" className="max-w-[280px] px-2.5 py-2">{label}</TooltipPopup>
    </Tooltip>
  );
}

function TableHeader({ children }: { children: ReactNode }) {
  return <div className="flex min-h-10 items-center px-4 text-[13px] font-semibold text-[#475467]">{children}</div>;
}

function TableCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex min-h-[58px] items-center px-4 py-2 text-[14px] text-[#22292f] ${className}`}>{children}</div>;
}

function RuleValue({ isEditing, value, onChange }: { isEditing: boolean; value: number; onChange: (value: number) => void }) {
  return (
    <TableCell>
      {isEditing ? (
        <Input className="max-w-[120px]" type="number" min={0} value={value} onChange={(event) => onChange(Number(event.target.value))} aria-label={`${value} minutes`} />
      ) : (
        <span className="font-medium">{value}</span>
      )}
    </TableCell>
  );
}
