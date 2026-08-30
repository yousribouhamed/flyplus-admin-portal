"use client";

import { useState, type ReactNode } from "react";
import { Image as ImageIcon, MessageCircle, Phone } from "lucide-react";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge } from "@/components/status-badge";
import { FailedDeliveryStatusBadge } from "@/components/failed-deliveries-board";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import type {
  BaggageReturn,
  ContactAttempt,
  ContactChannel,
  FailedDelivery,
  FailedDeliveryTimelineEntry,
  TimelineCategory,
} from "@/data";
import {
  Car,
  Check,
  Clock,
  Luggage,
  Mail,
  MoreVertical,
  Pin,
  Shield,
  Warehouse,
} from "@/icons";

/* -------------------------------------------------------------------------- */
/*  Shared card primitives                                                     */
/* -------------------------------------------------------------------------- */

function InfoCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

function Field({ label, value, wide }: { label: string; value: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "lg:col-span-2" : undefined}>
      <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-[#22292f]">{value}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Overview                                                                   */
/* -------------------------------------------------------------------------- */

function OverviewTab({ delivery }: { delivery: FailedDelivery }) {
  return (
    <div className="flex flex-col gap-5">
      <InfoCard title="Booking">
        <FieldGrid>
          <Field label="Booking ID" value={delivery.bookingId} />
          <Field label="Tracking" value={delivery.tracking} />
          <Field label="Airport" value={delivery.airport} wide />
          <Field label="Address" value={delivery.address} wide />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Passenger">
        <FieldGrid>
          <Field label="Name" value={delivery.passengerName} />
          <Field label="Phone Number" value={delivery.passengerPhone} />
          <Field label="Email" value={delivery.passengerEmail} />
          <Field
            label="Pending Action"
            value={<StatusBadge tone="Pending">{delivery.pendingAction}</StatusBadge>}
          />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Driver">
        <FieldGrid>
          <Field label="ID" value={delivery.driverId} />
          <Field label="Name" value={delivery.driverName} />
          <Field label="Phone Number" value={delivery.driverPhone} />
        </FieldGrid>
      </InfoCard>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Activity & contact logs                                                    */
/* -------------------------------------------------------------------------- */

function TimelineIcon({ category }: { category: TimelineCategory }) {
  const props = { width: 14, height: 14 };
  switch (category) {
    case "dispatch":
      return <Shield {...props} />;
    case "driver":
      return <Car {...props} />;
    case "location":
      return <Pin {...props} />;
    case "contact":
      return <Phone className="size-3.5" aria-hidden="true" />;
    case "system":
    default:
      return <Clock {...props} />;
  }
}

function OperationalTimeline({ entries }: { entries: FailedDeliveryTimelineEntry[] }) {
  return (
    <InfoCard title="Operational Timeline">
      <ol className="rounded-lg bg-[#f5f9ff] p-3">
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            className={`flex gap-3 py-2.5 ${
              index !== entries.length - 1 ? "border-b border-[#dbeafe]" : ""
            }`}
          >
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#e0ecff] text-brand">
              <TimelineIcon category={entry.category} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-[#7890a5]">
                {entry.timestamp} · {entry.actor}
              </p>
              <p className="mt-0.5 text-[14px] font-semibold text-[#22292f]">{entry.title}</p>
            </div>
          </li>
        ))}
      </ol>
    </InfoCard>
  );
}

function ChannelIcon({ channel }: { channel: ContactChannel }) {
  if (channel === "Call") return <Phone className="size-4" aria-hidden="true" />;
  if (channel === "WhatsApp") return <MessageCircle className="size-4" aria-hidden="true" />;
  return <Mail width={16} height={16} />;
}

/** Minutes between two "YYYY-MM-DD HH:MM" stamps, or null when unparseable. */
function minutesBetween(from: string, to: string) {
  const start = Date.parse(from.replace(" ", "T"));
  const end = Date.parse(to.replace(" ", "T"));
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / 60000);
}

function timeOf(timestamp: string) {
  return timestamp.split(" ")[1] ?? timestamp;
}

function ContactAttemptLogs({ attempts, allowed }: { attempts: ContactAttempt[]; allowed: number }) {
  return (
    <InfoCard
      title="Contact Attempt Logs"
      action={
        <span className="rounded-full bg-[#f2f4f7] px-2.5 py-1 text-[12px] font-semibold text-[#667085]">
          {attempts.length} of {allowed} attempts used
        </span>
      }
    >
      <ol className="grid">
        {attempts.map((attempt, index) => {
          const previous = attempts[index - 1];
          const gap = previous ? minutesBetween(previous.timestamp, attempt.timestamp) : null;
          const unreachable = attempt.outcome.toLowerCase().includes("unreachable");

          return (
            <li key={attempt.id}>
              {gap !== null && (
                <div className="flex gap-3">
                  <div className="flex w-9 shrink-0 justify-center self-stretch">
                    <span className="w-px border-l border-dashed border-[#d0d5dd]" aria-hidden="true" />
                  </div>
                  <p className="flex items-center gap-1.5 py-2.5 text-[12px] font-medium text-[#98a2b3]">
                    <Clock width={13} height={13} />
                    {gap} min waiting period enforced
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full ring-1 ${
                      unreachable
                        ? "bg-[#fef3f2] text-[#b42318] ring-[#fecdca]"
                        : "bg-[#fffaeb] text-[#b54708] ring-[#fedf89]"
                    }`}
                  >
                    <ChannelIcon channel={attempt.channel} />
                  </span>
                  {index !== attempts.length - 1 && (
                    <span className="w-px flex-1 bg-[#eaecf0]" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-1 pt-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-[14px] font-semibold text-[#22292f]">Attempt {index + 1}</p>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#f2f4f7] px-2 py-0.5 text-[12px] font-semibold text-[#475467]">
                      {attempt.channel}
                    </span>
                    <span className="text-[#d0d5dd]" aria-hidden="true">
                      ·
                    </span>
                    <p className="text-[13px] font-medium text-[#7890a5]">{timeOf(attempt.timestamp)}</p>
                    <div className="ms-auto">
                      <StatusBadge tone={unreachable ? "Delivery Failed" : "Pending"}>
                        {attempt.outcome}
                      </StatusBadge>
                    </div>
                  </div>

                  <p className="mt-2 border-l-2 border-[#eaecf0] pl-3 text-[13px] font-medium text-[#475467] italic">
                    {attempt.note}
                  </p>

                  {attempt.attachment && (
                    <button className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-[#eaecf0] bg-white py-1.5 pl-1.5 pr-3 transition duration-100 ease-linear hover:bg-[#f9fafb]">
                      <span className="grid size-7 place-items-center rounded-md bg-[#f2f4f7] text-[#667085]">
                        <ImageIcon className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-[13px] font-medium text-[#344054]">{attempt.attachment}</span>
                      <span className="text-[13px] font-semibold text-brand">Open</span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </InfoCard>
  );
}

function ActivityTab({ delivery }: { delivery: FailedDelivery }) {
  return (
    <div className="flex flex-col gap-5">
      <OperationalTimeline entries={delivery.timeline} />
      <ContactAttemptLogs attempts={delivery.contactAttempts} allowed={delivery.attemptsAllowed} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Baggage return                                                             */
/* -------------------------------------------------------------------------- */

function ReturnStatusBadge({ status }: { status: BaggageReturn["status"] }) {
  const tone =
    status === "Collected"
      ? "Delivered"
      : status === "Ready for collection"
        ? "On Track"
        : status === "Returned to airport"
          ? "Scheduled"
          : "In Transit";

  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

function CustodyStep({
  icon,
  label,
  name,
  timestamp,
  muted,
}: {
  icon: ReactNode;
  label: string;
  name: string;
  timestamp: string;
  muted?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full ${
          muted ? "bg-[#f2f4f7] text-[#98a2b3]" : "bg-[#e0ecff] text-brand"
        }`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[#7890a5]">{label}</p>
        <p className="mt-0.5 text-[14px] font-semibold text-[#22292f]">{name}</p>
        <p className="mt-0.5 text-[12px] font-medium text-[#98a2b3]">{timestamp}</p>
      </div>
    </div>
  );
}

function BaggageReturnTab({ delivery }: { delivery: FailedDelivery }) {
  const info = delivery.baggageReturn;
  const handedOver = info.handoverAt !== "Pending";

  return (
    <div className="flex flex-col gap-5">
      <InfoCard title="Return to Airport" action={<ReturnStatusBadge status={info.status} />}>
        <FieldGrid>
          <Field label="Returned at" value={info.returnedAt} />
          <Field label="Storage location" value={info.storageLocation} wide />
          <Field label="Airport" value={delivery.airport} />
        </FieldGrid>

        <div className="mt-5 border-t border-[#eaecf0] pt-4">
          <p className="text-[14px] font-semibold text-[#22292f]">Custody handover</p>
          <div className="mt-3 flex flex-wrap items-start gap-4">
            <CustodyStep
              icon={<Car width={16} height={16} />}
              label="Released by"
              name={info.custodyFrom}
              timestamp={info.returnedAt}
            />
            <CustodyStep
              icon={handedOver ? <Check width={16} height={16} /> : <Clock width={16} height={16} />}
              label="Received by"
              name={info.custodyTo}
              timestamp={handedOver ? info.handoverAt : "Awaiting handover"}
              muted={!handedOver}
            />
          </div>
        </div>
      </InfoCard>

      <InfoCard title="Returned Baggage">
        <div className="grid gap-2">
          {info.bags.map((bag) => (
            <div
              key={bag.barcode}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#eaecf0] bg-white p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#eff6ff] text-brand">
                  <Luggage width={18} height={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#7890a5]">Bag Barcode</p>
                  <p className="text-[14px] font-semibold text-[#22292f]">{bag.barcode}</p>
                </div>
              </div>
              <p className="text-[13px] font-medium text-[#667085]">{bag.description}</p>
              <span className="rounded-md bg-[#eff6ff] px-2 py-1 text-[12px] font-semibold text-brand">
                {bag.photos} photo{bag.photos === 1 ? "" : "s"}
              </span>
            </div>
          ))}
        </div>
      </InfoCard>

      <InfoCard
        title="Self-collection"
        action={
          info.readyForCollection ? (
            <StatusBadge tone="On Track">Ready for collection</StatusBadge>
          ) : (
            <StatusBadge tone="Pending">Not released yet</StatusBadge>
          )
        }
      >
        <FieldGrid>
          <Field label="Collection reference" value={info.collectionReference} />
          <Field label="Collection window" value={info.collectionWindow} wide />
          <Field label="Collection desk" value={info.collectionDesk} />
        </FieldGrid>

        {!info.readyForCollection && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-[#f5f9ff] px-3 py-2.5 text-[13px] font-medium text-[#344054]">
            <Warehouse width={16} height={16} className="shrink-0 text-brand" />
            The bag is held at the desk until the passenger confirms self-collection or a new delivery slot.
          </p>
        )}
      </InfoCard>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Board                                                                      */
/* -------------------------------------------------------------------------- */

export function FailedDeliveryDetailBoard({ delivery }: { delivery: FailedDelivery }) {
  const [tab, setTab] = useState("overview");

  return (
    <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as string)} className="w-fit">
          <Tabs.List type="button-minimal" aria-label="Failed delivery sections" className="w-fit">
            <Tabs.Item id="overview">Overview</Tabs.Item>
            <Tabs.Item id="activity">Activity &amp; Contact Logs</Tabs.Item>
            <Tabs.Item id="baggage">Baggage Return</Tabs.Item>
          </Tabs.List>
        </Tabs>

        <div className="flex items-center gap-2">
          <FailedDeliveryStatusBadge status={delivery.status} />
          <Menu>
            <MenuTrigger
              aria-label={`Actions for ${delivery.bookingId}`}
              className="grid size-8 place-items-center rounded-md text-[#1f232c] transition duration-100 ease-linear hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#207ce1]"
            >
              <MoreVertical width={18} height={18} />
            </MenuTrigger>
            <MenuPopup align="end" sideOffset={6} className="w-52">
              <MenuItem>Re-attempt delivery</MenuItem>
              <MenuItem>Release for self-collection</MenuItem>
              <MenuItem>Contact passenger</MenuItem>
              <MenuSeparator />
              <MenuItem variant="destructive">Cancel delivery</MenuItem>
            </MenuPopup>
          </Menu>
        </div>
      </div>

      {tab === "overview" ? (
        <OverviewTab delivery={delivery} />
      ) : tab === "activity" ? (
        <ActivityTab delivery={delivery} />
      ) : (
        <BaggageReturnTab delivery={delivery} />
      )}
    </div>
  );
}
