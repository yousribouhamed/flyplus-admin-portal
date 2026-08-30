"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, HelpCircle, Mail, Phone, Plus, QrCode, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { OTPField, OTPFieldInput } from "@/components/ui/otp-field";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Tabs } from "@/components/base/tabs";
import {
  bookingServiceLabels,
  type BookingLink,
  type BookingLinkManifestEntry,
  type BookingLinkPassenger,
} from "@/data";
import { Check, Luggage, Search, Upload } from "@/icons";

/* -------------------------------------------------------------------------- */
/*  Shell                                                                       */
/* -------------------------------------------------------------------------- */

function PageShell({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fafbfc]" style={{ fontFamily: "var(--font-ui)" }}>
      <header className="sticky top-0 z-20 border-b border-[#eaecf0] bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center justify-between gap-3 px-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/fly-plus-logo.svg" alt="Fly+" className="h-6" />
          {action}
        </div>
      </header>
      {children}
      <footer className="mx-auto w-full max-w-[1080px] px-5 pb-10 pt-6 text-center">
        <p className="text-[12px] font-medium text-[#98a2b3]">
          Powered by <span className="font-semibold text-[#667085]">Fly+</span>
        </p>
      </footer>
    </div>
  );
}

function SupportPopover() {
  return (
    <Popover>
      <PopoverTrigger className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#eaecf0] transition duration-100 ease-linear hover:bg-[#f9fafb]">
        <HelpCircle className="size-3.5" aria-hidden="true" />
        Contact support
      </PopoverTrigger>
      <PopoverPopup align="end" sideOffset={8} className="w-64">
        <p className="text-[13px] font-semibold text-[#101828]">Need a hand?</p>
        <p className="mt-1 text-[12px] font-medium text-[#667085]">
          Our team is available 24/7 to help with your baggage.
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#f9fafb] px-3 py-2 text-[13px] font-semibold text-[#22292f]">
          <Phone className="size-4 text-brand" aria-hidden="true" />
          +966 800 123 4567
        </div>
      </PopoverPopup>
    </Popover>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 1 — Verify                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Combines the reference's separate landing + OTP modal into one screen —
 * a whole page behind a single button was a wasted step.
 */
function VerifyGate({ link, onVerified }: { link: BookingLink; onVerified: () => void }) {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");

  return (
    <PageShell action={<SupportPopover />}>
      <main className="mx-auto grid w-full max-w-[1080px] place-items-center px-5 py-16">
        <div className="w-full max-w-[440px] rounded-2xl border border-[#eaecf0] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <p className="text-[13px] font-semibold text-brand">{link.agency}</p>
          <h1 className="mt-2 text-[22px] font-semibold leading-tight text-[#101828]">
            Add bags for {link.groupName}
          </h1>
          <p className="mt-2 text-[14px] font-medium leading-5 text-[#667085]">
            {sent
              ? `Enter the 6-digit code we sent to ${link.phoneMask} and ${link.emailMask}.`
              : `We'll send a code to ${link.phoneMask} and ${link.emailMask} to confirm it's you.`}
          </p>

          {sent ? (
            <div className="mt-6 grid gap-4">
              <OTPField value={code} onValueChange={setCode} length={6} size="lg" className="justify-between gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <OTPFieldInput
                    key={index}
                    className="size-12 rounded-xl text-[18px] font-semibold sm:size-12"
                  />
                ))}
              </OTPField>
              <Button className="w-full justify-center" disabled={code.length !== 6} onClick={onVerified}>
                Verify &amp; continue
              </Button>
              <button
                type="button"
                onClick={() => setCode("")}
                className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:underline"
              >
                Didn&apos;t get it? Resend code
              </button>
            </div>
          ) : (
            <Button className="mt-6 w-full justify-center" onClick={() => setSent(true)}>
              Send verification code
            </Button>
          )}

          <p className="mt-6 border-t border-[#eaecf0] pt-4 text-[12px] font-medium leading-5 text-[#98a2b3]">
            This keeps your booking and passenger details private.
          </p>
        </div>
      </main>
    </PageShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Booking summary                                                             */
/* -------------------------------------------------------------------------- */

function SummaryItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#7890a5]">{label}</p>
      <p className="mt-1 truncate text-[14px] font-semibold text-[#22292f]">{value}</p>
    </div>
  );
}

function BookingSummary({ link }: { link: BookingLink }) {
  const [qrOpen, setQrOpen] = useState(false);
  const isGroup = link.bookingMode === "Group";

  return (
    <section className="rounded-xl border border-[#eaecf0] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-brand">Your booking</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            {link.reference} · booked by {link.agency}
          </p>
        </div>
        <Button color="secondary" onClick={() => setQrOpen(true)}>
          <QrCode className="size-4" aria-hidden="true" />
          Show QR code
        </Button>
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryItem label={isGroup ? "Group" : "Passenger"} value={link.groupName} />
        <SummaryItem label="Booking type" value={link.bookingMode} />
        <SummaryItem label="PNR" value={link.pnr} />
        <SummaryItem label="Service" value={bookingServiceLabels[link.service]} />
        <SummaryItem label="Flight" value={link.arrivalFlight} />
        <SummaryItem
          label={link.service === "D2A" ? "Pickup address" : "Delivery address"}
          value={link.departureAddress}
        />
        <SummaryItem label="Estimated delivery" value={link.estDelivery} />
        <SummaryItem
          label="Payment"
          value={
            link.paymentPaid ? (
              <span className="text-[#027a48]">Paid</span>
            ) : (
              <span className="text-[#b54708]">SAR {link.paymentDue} due</span>
            )
          }
        />
      </div>

      {!link.paymentPaid && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fffaeb] px-4 py-3">
          <p className="text-[13px] font-medium text-[#93370d]">
            Payment of SAR {link.paymentDue} is due before your bags are collected.
          </p>
          <Button className="shrink-0">Pay now</Button>
        </div>
      )}

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="max-w-[380px]">
          <DialogHeader>
            <DialogTitle>Booking QR code</DialogTitle>
            <DialogDescription>Show this to the Fly+ agent when they collect your bags.</DialogDescription>
          </DialogHeader>
          <DialogPanel scrollFade={false}>
            <div className="grid place-items-center gap-3 py-2">
              <div className="grid size-44 place-items-center rounded-xl border border-[#eaecf0] bg-[#f9fafb]">
                <QrCode className="size-24 text-[#22292f]" aria-hidden="true" />
              </div>
              <p className="text-[14px] font-semibold text-[#22292f]">{link.reference}</p>
            </div>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button color="secondary">Close</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Passenger checklist                                                         */
/* -------------------------------------------------------------------------- */

function BagCard({
  bag,
  onRemove,
  onNoteChange,
}: {
  bag: BookingLinkPassenger["bags"][number];
  onRemove: () => void;
  onNoteChange: (note: string) => void;
}) {
  return (
    <article className="overflow-hidden rounded-lg border border-[#eaecf0] bg-white">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={bag.photoUrl} alt={`Bag ${bag.id}`} className="h-28 w-full object-cover" />
        <button
          type="button"
          aria-label={`Remove ${bag.id}`}
          onClick={onRemove}
          className="absolute right-2 top-2 grid size-7 place-items-center rounded-md bg-white/95 text-[#b42318] shadow-sm transition duration-100 ease-linear hover:bg-[#fef3f2]"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="grid gap-2 p-3">
        <div>
          <p className="text-[12px] font-medium text-[#7890a5]">Bag tag</p>
          <p className="text-[14px] font-semibold text-[#22292f]">{bag.barcode}</p>
        </div>
        <Textarea
          value={bag.note}
          onChange={(event) => onNoteChange(event.target.value)}
          placeholder="Add a note (optional)"
          className="min-h-[52px] resize-none text-[13px]"
        />
      </div>
    </article>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#7890a5]">{label}</p>
      <p className="mt-1 truncate text-[14px] font-semibold text-[#22292f]">
        {value || <span className="font-medium text-[#98a2b3]">—</span>}
      </p>
    </div>
  );
}

function PassengerRow({
  passenger,
  expanded,
  fromManifest,
  onToggle,
  onChange,
  onAddBag,
}: {
  passenger: BookingLinkPassenger;
  expanded: boolean;
  /** Group passengers come from the agency's list — their details are not retyped here. */
  fromManifest: boolean;
  onToggle: () => void;
  onChange: (next: BookingLinkPassenger) => void;
  onAddBag: () => void;
}) {
  const done = passenger.bags.length > 0 && passenger.passport.trim() !== "";
  const bagCount = passenger.bags.length;

  return (
    <li className="overflow-hidden rounded-xl border border-[#eaecf0] bg-white">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 p-4 text-left transition duration-100 ease-linear hover:bg-[#fcfcfd]"
      >
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-full ${
            done ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#f2f4f7] text-[#98a2b3]"
          }`}
        >
          {done ? <Check width={16} height={16} /> : <Luggage width={16} height={16} />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-[#101828]">
            {passenger.name || "Unnamed passenger"}
          </span>
          <span className="mt-0.5 block truncate text-[12px] font-medium text-[#667085]">
            {passenger.hotel} · Room {passenger.room} · PNR {passenger.pnr}
          </span>
        </span>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${
            done
              ? "bg-[#ecfdf3] text-[#027a48]"
              : bagCount > 0
                ? "bg-[#fffaeb] text-[#b54708]"
                : "bg-[#f2f4f7] text-[#667085]"
          }`}
        >
          {bagCount === 0 ? "No bags yet" : done ? `${bagCount} bag${bagCount === 1 ? "" : "s"}` : "Needs passport"}
        </span>

        <ChevronDown
          className={`size-4 shrink-0 text-[#98a2b3] transition duration-100 ease-linear ${expanded ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <div className="border-t border-[#eaecf0] bg-[#fcfcfd] p-4">
          {fromManifest ? (
            <div className="grid gap-4 rounded-lg border border-[#eaecf0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
              <ReadOnlyField label="Full name" value={passenger.name} />
              <ReadOnlyField label="Passport number" value={passenger.passport} />
              <ReadOnlyField label="PNR" value={passenger.pnr} />
              <ReadOnlyField label="Hotel" value={passenger.hotel} />
              <ReadOnlyField label="Room" value={passenger.room} />
              <p className="text-[12px] font-medium text-[#98a2b3] sm:col-span-2 lg:col-span-5">
                Filled in from the passenger list your agency provided.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Field>
                <FieldLabel>Full name</FieldLabel>
                <Input value={passenger.name} onChange={(e) => onChange({ ...passenger, name: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel>Passport number</FieldLabel>
                <Input
                  value={passenger.passport}
                  onChange={(e) => onChange({ ...passenger, passport: e.target.value.toUpperCase() })}
                  placeholder="Required"
                />
              </Field>
              <Field>
                <FieldLabel>PNR</FieldLabel>
                <Input value={passenger.pnr} onChange={(e) => onChange({ ...passenger, pnr: e.target.value.toUpperCase() })} />
              </Field>
              <Field>
                <FieldLabel>Hotel</FieldLabel>
                <Input value={passenger.hotel} onChange={(e) => onChange({ ...passenger, hotel: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel>Room</FieldLabel>
                <Input value={passenger.room} onChange={(e) => onChange({ ...passenger, room: e.target.value })} />
              </Field>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[14px] font-semibold text-[#22292f]">
              Bags {bagCount > 0 && <span className="font-medium text-[#667085]">({bagCount})</span>}
            </p>
            <Button color="secondary" onClick={onAddBag}>
              <Plus width={16} height={16} />
              Add bag
            </Button>
          </div>

          {bagCount === 0 ? (
            <button
              type="button"
              onClick={onAddBag}
              className="mt-3 flex min-h-[132px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 text-center transition duration-100 ease-linear hover:border-brand hover:bg-[#f5f9ff]"
            >
              <span className="grid size-10 place-items-center rounded-full border border-[#d0d5dd] bg-[#f9fafb] text-[#667085]">
                <Upload width={18} height={18} />
              </span>
              <span className="text-[14px] font-semibold text-[#22292f]">Add a photo of each bag</span>
              <span className="text-[12px] font-medium text-[#667085]">
                Photos help our drivers identify the right bag
              </span>
            </button>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {passenger.bags.map((bag, index) => (
                <BagCard
                  key={bag.id}
                  bag={bag}
                  onRemove={() =>
                    onChange({ ...passenger, bags: passenger.bags.filter((_, i) => i !== index) })
                  }
                  onNoteChange={(note) =>
                    onChange({
                      ...passenger,
                      bags: passenger.bags.map((item, i) => (i === index ? { ...item, note } : item)),
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/*  Add bag                                                                     */
/* -------------------------------------------------------------------------- */

const MAX_BAG_PHOTO_BYTES = 10 * 1024 * 1024;
/** Used when the customer skips the photo — the bag card still needs an image. */
const BAG_PHOTO_PLACEHOLDER = "/bag-photo-navy.jpg";

function NativeSelect({
  value,
  onChange,
  children,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
  ariaLabel: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 w-full appearance-none rounded-lg bg-white pl-3 pr-10 text-[14px] font-medium outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand ${value ? "text-[#22292f]" : "text-[#98a2b3]"}`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#98a2b3]" aria-hidden="true" />
    </div>
  );
}

/**
 * Bag-first entry. Group bookings resolve the passenger from the agency's
 * manifest, so the only things typed are the bag tag and an optional note;
 * Individual bookings pick from the passengers already on the booking.
 */
function AddBagDialog({
  open,
  onOpenChange,
  isGroup,
  manifest,
  passengers,
  presetPassengerId,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isGroup: boolean;
  manifest: BookingLinkManifestEntry[];
  passengers: BookingLinkPassenger[];
  presetPassengerId: string | null;
  onSubmit: (input: {
    barcode: string;
    note: string;
    photoUrl: string;
    manifestId: string;
    passengerId: string;
  }) => void;
}) {
  const [barcode, setBarcode] = useState("");
  const [note, setNote] = useState("");
  const [manifestId, setManifestId] = useState("");
  const [passengerId, setPassengerId] = useState("");
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [photoError, setPhotoError] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);

  const clearPhoto = () => {
    setPhoto((current) => {
      if (current) URL.revokeObjectURL(current.url);
      return null;
    });
  };

  const pickPhoto = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("That file isn't an image. Use a JPG, PNG or HEIC photo.");
      return;
    }
    if (file.size > MAX_BAG_PHOTO_BYTES) {
      setPhotoError("That photo is over 10MB. Try a smaller one.");
      return;
    }
    setPhotoError("");
    clearPhoto();
    setPhoto({ url: URL.createObjectURL(file), name: file.name });
  };

  const preset = presetPassengerId ? passengers.find((p) => p.id === presetPassengerId) : undefined;
  const presetManifest = preset ? manifest.find((entry) => entry.pnr === preset.pnr) : undefined;

  const selectedManifest = presetManifest ?? manifest.find((entry) => entry.id === manifestId);
  const selectedPassenger = preset ?? passengers.find((p) => p.id === passengerId);

  const ready =
    barcode.trim() !== "" && (isGroup ? Boolean(selectedManifest) : Boolean(selectedPassenger));

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setBarcode("");
      setNote("");
      setManifestId("");
      setPassengerId("");
      setPhotoError("");
      clearPhoto();
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add a bag</DialogTitle>
          <DialogDescription>
            {isGroup
              ? "Scan or type the bag tag, then pick who it belongs to — the rest fills in from your agency's passenger list."
              : "Scan or type the bag tag and add anything the driver should know."}
          </DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="grid gap-4">
            <Field>
              <FieldLabel>Bag tag / barcode</FieldLabel>
              <Input
                size="lg"
                value={barcode}
                autoFocus
                onChange={(event) => setBarcode(event.target.value.toUpperCase())}
                placeholder="e.g. 24P133C"
              />
            </Field>

            {isGroup ? (
              <Field>
                <FieldLabel>Passenger</FieldLabel>
                {presetManifest ? (
                  <p className="rounded-lg bg-[#f9fafb] px-3 py-2.5 text-[14px] font-semibold text-[#22292f]">
                    {presetManifest.name}
                  </p>
                ) : (
                  <NativeSelect value={manifestId} onChange={setManifestId} ariaLabel="Passenger">
                    <option value="" disabled>
                      Select passenger
                    </option>
                    {manifest.map((entry) => (
                      <option key={entry.id} value={entry.id} className="text-[#22292f]">
                        {entry.name} · PNR {entry.pnr}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            ) : (
              <Field>
                <FieldLabel>Passenger</FieldLabel>
                {preset ? (
                  <p className="rounded-lg bg-[#f9fafb] px-3 py-2.5 text-[14px] font-semibold text-[#22292f]">
                    {preset.name || "Unnamed passenger"}
                  </p>
                ) : (
                  <NativeSelect value={passengerId} onChange={setPassengerId} ariaLabel="Passenger">
                    <option value="" disabled>
                      Select passenger
                    </option>
                    {passengers.map((entry) => (
                      <option key={entry.id} value={entry.id} className="text-[#22292f]">
                        {entry.name || "Unnamed passenger"}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
            )}

            {isGroup && selectedManifest && (
              <div className="grid gap-3 rounded-lg bg-[#f9fafb] p-3 sm:grid-cols-2">
                <ReadOnlyField label="Passport number" value={selectedManifest.passport} />
                <ReadOnlyField label="PNR" value={selectedManifest.pnr} />
                <ReadOnlyField label="Hotel" value={selectedManifest.hotel} />
                <ReadOnlyField label="Room" value={selectedManifest.room} />
              </div>
            )}

            <Field>
              <FieldLabel>Bag photo</FieldLabel>
              {photo ? (
                <div className="flex items-center gap-3 rounded-lg border border-[#eaecf0] bg-white p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="Bag preview" className="size-16 shrink-0 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[#22292f]">{photo.name}</p>
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="mt-0.5 text-[12px] font-semibold text-brand transition duration-100 ease-linear hover:underline"
                    >
                      Replace photo
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove bag photo"
                    onClick={clearPhoto}
                    className="grid size-8 shrink-0 place-items-center rounded-md text-[#b42318] transition duration-100 ease-linear hover:bg-[#fef3f2]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    pickPhoto(event.dataTransfer.files);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="flex min-h-[104px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 text-center transition duration-100 ease-linear hover:border-brand hover:bg-[#f5f9ff]"
                  >
                    <span className="grid size-9 place-items-center rounded-full border border-[#d0d5dd] bg-[#f9fafb] text-[#667085]">
                      <Upload width={16} height={16} />
                    </span>
                    <span className="text-[13px] font-semibold text-[#22292f]">Add a photo of this bag</span>
                    <span className="text-[12px] font-medium text-[#667085]">
                      Helps our driver pick the right bag · JPG or PNG, up to 10MB
                    </span>
                  </button>
                </div>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Bag photo"
                onChange={(event) => {
                  pickPhoto(event.target.files);
                  event.target.value = "";
                }}
              />
              {photoError && <p className="text-[12px] font-medium text-[#b42318]">{photoError}</p>}
            </Field>

            <Field>
              <FieldLabel>Note (optional)</FieldLabel>
              <Textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Fragile, oversized, colour…"
                className="min-h-[64px] resize-none"
              />
            </Field>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Cancel</Button>} />
          <Button
            disabled={!ready}
            onClick={() => {
              onSubmit({
                barcode: barcode.trim(),
                note: note.trim(),
                photoUrl: photo?.url ?? BAG_PHOTO_PLACEHOLDER,
                manifestId: selectedManifest?.id ?? "",
                passengerId: selectedPassenger?.id ?? "",
              });
              // The object URL is now owned by the bag — don't revoke it on close.
              setPhoto(null);
              close(false);
            }}
          >
            Add bag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  By Bag — review surface                                                     */
/* -------------------------------------------------------------------------- */

interface BagRow {
  bag: BookingLinkPassenger["bags"][number];
  passenger: BookingLinkPassenger;
}

/**
 * A flat list of every bag captured so far. Entry stays bag-first through the
 * Add bag dialog; this view exists to check the result — which is also the only
 * place a tag typed twice becomes visible.
 */
function BagListView({
  rows,
  duplicateBarcodes,
  onNoteChange,
  onRemove,
}: {
  rows: BagRow[];
  duplicateBarcodes: Set<string>;
  onNoteChange: (passengerId: string, bagId: string, note: string) => void;
  onRemove: (passengerId: string, bagId: string) => void;
}) {
  if (rows.length === 0) {
    return (
      <div className="grid min-h-32 place-items-center rounded-xl border border-dashed border-[#cfd8e3] bg-white px-4 text-center">
        <div>
          <p className="text-[14px] font-semibold text-[#344054]">No bags yet</p>
          <p className="mt-1 text-[12px] font-medium text-[#667085]">
            Use Add bag to scan or type a bag tag.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid gap-2.5">
      {rows.map(({ bag, passenger }) => {
        const duplicate = duplicateBarcodes.has(bag.barcode);

        return (
          <li
            key={`${passenger.id}-${bag.id}`}
            className={`flex flex-wrap items-start gap-4 rounded-xl border bg-white p-4 ${
              duplicate ? "border-[#fec84b]" : "border-[#eaecf0]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bag.photoUrl}
              alt={`Bag ${bag.barcode}`}
              className="size-16 shrink-0 rounded-lg object-cover"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[15px] font-semibold text-[#101828]">{bag.barcode}</p>
                {duplicate && (
                  <span className="rounded-full bg-[#fffaeb] px-2.5 py-1 text-[12px] font-semibold text-[#b54708]">
                    Duplicate tag
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#667085]">
                {passenger.name || "Unnamed passenger"} · PNR {passenger.pnr}
              </p>
              <Textarea
                value={bag.note}
                onChange={(event) => onNoteChange(passenger.id, bag.id, event.target.value)}
                placeholder="Add a note (optional)"
                className="mt-3 min-h-[52px] resize-none text-[13px]"
              />
            </div>

            <button
              type="button"
              aria-label={`Remove ${bag.barcode}`}
              onClick={() => onRemove(passenger.id, bag.id)}
              className="grid size-8 shrink-0 place-items-center rounded-md text-[#b42318] transition duration-100 ease-linear hover:bg-[#fef3f2]"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/*  Board                                                                       */
/* -------------------------------------------------------------------------- */

export function BookingLinkBoard({ link }: { link: BookingLink }) {
  const [verified, setVerified] = useState(false);
  const [passengers, setPassengers] = useState(link.passengers);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [addBagFor, setAddBagFor] = useState<string | null>(null);
  const [addBagOpen, setAddBagOpen] = useState(false);
  const [view, setView] = useState<"passenger" | "bag">("passenger");

  const isGroup = link.bookingMode === "Group";
  /** A passenger the agency pre-registered — their details are read-only. */
  const manifestPnrs = useMemo(() => new Set(link.manifest.map((entry) => entry.pnr)), [link.manifest]);

  const isDone = (p: BookingLinkPassenger) => p.bags.length > 0 && p.passport.trim() !== "";
  const completed = passengers.filter(isDone).length;
  const totalBags = passengers.reduce((sum, p) => sum + p.bags.length, 0);
  const allDone = completed === passengers.length && passengers.length > 0;

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return passengers.filter((p) => {
      if (onlyIncomplete && isDone(p)) return false;
      if (!term) return true;
      return [p.name, p.pnr, p.hotel, p.room, ...p.bags.map((b) => b.barcode)].some((v) =>
        v.toLowerCase().includes(term),
      );
    });
  }, [passengers, query, onlyIncomplete]);

  const updatePassenger = (next: BookingLinkPassenger) =>
    setPassengers((current) => current.map((p) => (p.id === next.id ? next : p)));

  const bagRows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return passengers.flatMap((passenger) =>
      passenger.bags
        .filter((bag) =>
          term === ""
            ? true
            : [bag.barcode, bag.note, passenger.name, passenger.pnr].some((value) =>
                value.toLowerCase().includes(term),
              ),
        )
        .map((bag) => ({ bag, passenger })),
    );
  }, [passengers, query]);

  /** A tag entered more than once — only visible once bags are listed together. */
  const duplicateBarcodes = useMemo(() => {
    const seen = new Map<string, number>();
    passengers.forEach((passenger) =>
      passenger.bags.forEach((bag) => seen.set(bag.barcode, (seen.get(bag.barcode) ?? 0) + 1)),
    );
    return new Set([...seen.entries()].filter(([, count]) => count > 1).map(([barcode]) => barcode));
  }, [passengers]);

  const setBagNote = (passengerId: string, bagId: string, note: string) =>
    setPassengers((current) =>
      current.map((p) =>
        p.id === passengerId
          ? { ...p, bags: p.bags.map((bag) => (bag.id === bagId ? { ...bag, note } : bag)) }
          : p,
      ),
    );

  const removeBag = (passengerId: string, bagId: string) =>
    setPassengers((current) =>
      current.map((p) =>
        p.id === passengerId ? { ...p, bags: p.bags.filter((bag) => bag.id !== bagId) } : p,
      ),
    );

  const addPassenger = () => {
    const id = `p${passengers.length + 1}-${passengers.length}`;
    setPassengers((current) => [
      ...current,
      { id, name: "", passport: "", pnr: link.pnr, hotel: link.departureAddress, room: "", bags: [] },
    ]);
    setExpandedId(id);
  };

  const openAddBag = (passengerId: string | null) => {
    setAddBagFor(passengerId);
    setAddBagOpen(true);
  };

  /**
   * One bag, added bag-first. Group bookings resolve (or create) the passenger
   * from the manifest entry; Individual bookings append to the chosen passenger.
   */
  const addBag = ({
    barcode,
    note,
    photoUrl,
    manifestId,
    passengerId,
  }: {
    barcode: string;
    note: string;
    photoUrl: string;
    manifestId: string;
    passengerId: string;
  }) => {
    const bag = {
      id: `BAG-${String(totalBags + 1).padStart(3, "0")}`,
      barcode,
      photoUrl,
      note,
    };

    if (isGroup && manifestId) {
      const entry = link.manifest.find((item) => item.id === manifestId);
      if (!entry) return;

      setPassengers((current) => {
        const existing = current.find((p) => p.pnr === entry.pnr);
        if (existing) {
          setExpandedId(existing.id);
          return current.map((p) => (p.id === existing.id ? { ...p, bags: [...p.bags, bag] } : p));
        }
        const id = `m-${entry.id}`;
        setExpandedId(id);
        return [
          ...current,
          {
            id,
            name: entry.name,
            passport: entry.passport,
            pnr: entry.pnr,
            hotel: entry.hotel,
            room: entry.room,
            bags: [bag],
          },
        ];
      });
      return;
    }

    setPassengers((current) =>
      current.map((p) => (p.id === passengerId ? { ...p, bags: [...p.bags, bag] } : p)),
    );
    setExpandedId(passengerId);
  };

  if (!verified) return <VerifyGate link={link} onVerified={() => setVerified(true)} />;

  if (submitted) {
    return (
      <PageShell action={<SupportPopover />}>
        <main className="mx-auto grid w-full max-w-[1080px] place-items-center px-5 py-16">
          <div className="w-full max-w-[480px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
              <Check width={28} height={28} />
            </span>
            <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">All bags submitted</h1>
            <p className="mt-2 text-[14px] font-medium leading-5 text-[#667085]">
              {totalBags} bag{totalBags === 1 ? "" : "s"} across {passengers.length} passengers are confirmed for{" "}
              {link.groupName}. We&apos;ve emailed a copy to {link.representative}.
            </p>
            <Button color="secondary" className="mt-6" onClick={() => setSubmitted(false)}>
              Back to booking
            </Button>
          </div>
        </main>
      </PageShell>
    );
  }

  return (
    <PageShell action={<SupportPopover />}>
      <main className="mx-auto grid w-full max-w-[1080px] gap-4 px-5 py-6">
        <BookingSummary link={link} />

        {/* Progress — one number, stated plainly */}
        <section className="rounded-xl border border-[#eaecf0] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-brand">Add your bags</h2>
              <p className="mt-1 text-[13px] font-medium leading-5 text-[#667085]">
                {isGroup
                  ? "Add a bag tag and pick the passenger — their details fill in from your agency's list. Anyone with this link can help; changes save as you go."
                  : "Enter the passenger details and add a bag tag for each bag. Anyone with this link can help; changes save as you go."}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[22px] font-semibold leading-none text-[#101828]">
                {completed}
                <span className="text-[#98a2b3]">/{passengers.length}</span>
              </p>
              <p className="mt-1 text-[12px] font-medium text-[#667085]">passengers ready</p>
            </div>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#eaecf0]">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
              style={{ width: `${passengers.length ? (completed / passengers.length) * 100 : 0}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Tabs
              selectedKey={view}
              onSelectionChange={(key) => setView(key as "passenger" | "bag")}
              className="w-fit shrink-0"
            >
              <Tabs.List type="button-minimal" aria-label="Group bags by" className="w-fit">
                <Tabs.Item id="passenger">By Passenger</Tabs.Item>
                <Tabs.Item id="bag">By Bag</Tabs.Item>
              </Tabs.List>
            </Tabs>
            <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-white px-3 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset sm:max-w-[300px]">
              <Search width={16} height={16} className="shrink-0 text-[#98a2b3]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by bag tag, PNR, or passenger"
                aria-label="Search passengers and bags"
                className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
              />
            </div>
            {view === "passenger" && (
            <button
              type="button"
              onClick={() => setOnlyIncomplete((current) => !current)}
              aria-pressed={onlyIncomplete}
              className={`h-9 shrink-0 rounded-lg px-3 text-[13px] font-semibold transition duration-100 ease-linear ${
                onlyIncomplete
                  ? "bg-brand text-white"
                  : "bg-white text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset hover:bg-[#f9fafb]"
              }`}
            >
              Needs attention ({passengers.length - completed})
            </button>
            )}
            <div className="ms-auto flex flex-wrap items-center gap-2.5">
              <Button color="secondary" onClick={() => setInviteOpen(true)}>
                <UserPlus className="size-4" aria-hidden="true" />
                Invite someone to help
              </Button>
              <Button color="secondary" onClick={addPassenger}>
                <UserPlus className="size-4" aria-hidden="true" />
                Add passenger
              </Button>
              <Button onClick={() => openAddBag(null)}>
                <Plus width={16} height={16} />
                Add bag
              </Button>
            </div>
          </div>
        </section>

        {view === "bag" ? (
          <BagListView
            rows={bagRows}
            duplicateBarcodes={duplicateBarcodes}
            onNoteChange={setBagNote}
            onRemove={removeBag}
          />
        ) : visible.length > 0 ? (
          <ul className="grid gap-2.5">
            {visible.map((passenger) => (
              <PassengerRow
                key={passenger.id}
                passenger={passenger}
                expanded={expandedId === passenger.id}
                fromManifest={isGroup && manifestPnrs.has(passenger.pnr)}
                onToggle={() => setExpandedId((current) => (current === passenger.id ? null : passenger.id))}
                onChange={updatePassenger}
                onAddBag={() => openAddBag(passenger.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="grid min-h-32 place-items-center rounded-xl border border-dashed border-[#cfd8e3] bg-white px-4 text-center">
            <div>
              <p className="text-[14px] font-semibold text-[#344054]">No passengers match</p>
              <p className="mt-1 text-[12px] font-medium text-[#667085]">Try a different search or clear the filter.</p>
            </div>
          </div>
        )}

        {/* Delivery progress */}
        <section className="rounded-xl border border-[#eaecf0] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-brand">Delivery progress</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            {bookingServiceLabels[link.service]} · {link.status}
          </p>
          <ol className="mt-4 grid">
            {link.timeline.map((step, index) => (
              <li key={step.label} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full text-white ${
                      step.state === "done"
                        ? "bg-[#12b76a]"
                        : step.state === "current"
                          ? "bg-brand"
                          : "bg-[#e4e7ec]"
                    }`}
                  >
                    {step.state === "done" && <Check width={11} height={11} />}
                  </span>
                  {index !== link.timeline.length - 1 && <span className="w-px flex-1 bg-[#eaecf0]" />}
                </div>
                <div className="pb-5">
                  <p
                    className={`text-[14px] font-semibold ${
                      step.state === "upcoming" ? "text-[#98a2b3]" : "text-[#22292f]"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-[#98a2b3]">{step.timestamp}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {/* Sticky submit bar — one clear next action */}
      <div className="sticky bottom-0 z-20 border-t border-[#eaecf0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1080px] flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <p className="text-[13px] font-medium text-[#667085]">
            {allDone ? (
              <span className="font-semibold text-[#027a48]">
                All {passengers.length} passengers ready · {totalBags} bags
              </span>
            ) : (
              <>
                <span className="font-semibold text-[#22292f]">
                  {passengers.length - completed} passenger{passengers.length - completed === 1 ? "" : "s"}
                </span>{" "}
                still need a passport number or a bag
              </>
            )}
          </p>
          <Button disabled={!allDone} onClick={() => setConfirmOpen(true)}>
            Submit all bags
          </Button>
        </div>
      </div>

      <AddBagDialog
        open={addBagOpen}
        onOpenChange={setAddBagOpen}
        isGroup={isGroup}
        manifest={link.manifest}
        passengers={passengers}
        presetPassengerId={addBagFor}
        onSubmit={addBag}
      />

      {/* Invite */}
      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} groupName={link.groupName} />

      {/* Confirm — irreversibility spelled out before the button, not after */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Submit {totalBags} bags?</DialogTitle>
            <DialogDescription>
              This locks the list for {link.groupName}. You won&apos;t be able to add or edit bags afterwards — contact
              support if something changes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button color="secondary">Keep editing</Button>} />
            <Button
              onClick={() => {
                setConfirmOpen(false);
                setSubmitted(true);
              }}
            >
              Submit all bags
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

function InviteDialog({
  open,
  onOpenChange,
  groupName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupName: string;
}) {
  const [contact, setContact] = useState("");
  const [sent, setSent] = useState(false);

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setContact("");
      setSent(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Invite someone to help</DialogTitle>
          <DialogDescription>
            They&apos;ll get the same link and can add bags for {groupName}. One email or phone number per invite.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          {sent ? (
            <p className="flex items-center gap-2 rounded-lg bg-[#ecfdf3] px-3 py-2.5 text-[13px] font-medium text-[#027a48]">
              <Check width={16} height={16} />
              Invite sent to {contact}
            </p>
          ) : (
            <Field>
              <FieldLabel>Email or phone number</FieldLabel>
              <Input
                size="lg"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="name@example.com or +966 5X XXX XXXX"
              />
            </Field>
          )}
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">{sent ? "Done" : "Cancel"}</Button>} />
          {!sent && (
            <Button disabled={contact.trim() === ""} onClick={() => setSent(true)}>
              <Mail className="size-4" aria-hidden="true" />
              Send invite
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
