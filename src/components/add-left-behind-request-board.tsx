"use client";

import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FlowStepper } from "@/components/flow-stepper";
import { LocationMapPreview } from "@/components/location-map-preview";
import type { Coordinates } from "@/components/use-current-location-button";
import { Badge } from "@/components/ui/badge";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { ChevronDown, Luggage, Plus, Trash, Upload } from "@/icons";

function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-brand px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function BagPhotoGallery({
  barcode,
  photoCount,
  children,
}: {
  barcode: string;
  photoCount: number;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger render={children as React.ReactElement}>{null}</DialogTrigger>
      <DialogPopup className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Bag photos</DialogTitle>
          <DialogDescription>
            {photoCount} photo{photoCount === 1 ? "" : "s"} attached to {barcode}.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: photoCount }).map((_, index) => (
              <div
                key={index}
                className="relative min-h-[104px] overflow-hidden rounded-lg border border-[#d0d5dd] bg-[#eff6ff]"
              >
                <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,#93c5fd,transparent_28%),linear-gradient(135deg,#1d4ed8,#60a5fa)]">
                  <Luggage width={30} height={30} className="text-white/95" />
                </div>
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-semibold text-[#344054] shadow-sm">
                    Primary
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-md bg-white text-[#b42318] shadow-sm transition duration-100 ease-linear hover:bg-[#fef3f2]"
                >
                  <Trash width={13} height={13} />
                </button>
              </div>
            ))}
          </div>
        </DialogPanel>
        <div className="flex justify-end border-t border-[#eaecf0] px-6 py-4">
          <DialogClose render={<SecondaryButton>Close</SecondaryButton>} />
        </div>
      </DialogPopup>
    </Dialog>
  );
}

function LeftBehindRequestStepOne({
  bags,
  onAddBag,
  onDeleteBag,
}: {
  bags: AddedBag[];
  onAddBag: () => void;
  onDeleteBag: (bagId: number) => void;
}) {
  return (
    <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-brand">Bag Details</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Enter the bag barcode and attach its photos before adding it to the request.
          </p>
        </div>
        <span className="rounded-full bg-[#eff6ff] px-3 py-1 text-[12px] font-semibold text-brand">
          {bags.length} {bags.length === 1 ? "bag draft" : "bag drafts"}
        </span>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-4">
          <FieldControl label="Bag Barcode" required>
            <TextInput aria-label="Bag barcode" placeholder="Scan or enter bag barcode" />
          </FieldControl>

          <button className="flex min-h-[184px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#cfd8e3] bg-[#fbfcfd] px-4 py-6 text-center transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <span className="grid size-10 place-items-center rounded-full border border-[#d0d5dd] bg-white text-[#667085]">
              <Upload width={20} height={20} />
            </span>
            <span className="text-[13px] font-medium text-[#667085]">JPEG, PNG, JPG (max. 10MB)</span>
            <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              <Upload width={16} height={16} />
              You can add up to 5 bag pictures
            </span>
          </button>
        </div>

        <div className="grid content-start gap-3">
          <div>
            <p className="text-[14px] font-semibold text-[#22292f]">Bag pictures</p>
            <p className="mt-1 text-[12px] font-medium text-[#667085]">1 of 5 uploaded for this barcode.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative min-h-[82px] overflow-hidden rounded-lg border border-[#d0d5dd] bg-[#eff6ff]">
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,#93c5fd,transparent_28%),linear-gradient(135deg,#1d4ed8,#60a5fa)]">
                <Luggage width={34} height={34} className="text-white/95" />
              </div>
              <button
                aria-label="Remove bag picture"
                className="absolute inset-x-0 top-1/2 mx-auto grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white text-[#22292f] shadow-sm"
              >
                <Trash width={14} height={14} />
              </button>
            </div>
            {Array.from({ length: 4 }).map((_, index) => (
              <button
                key={index}
                aria-label={`Add bag picture ${index + 2}`}
                className="grid min-h-[82px] place-items-center rounded-lg border border-dashed border-[#cfd8e3] bg-white text-[#22292f] transition duration-100 ease-linear hover:bg-[#f9fafb]"
              >
                <Plus width={18} height={18} />
              </button>
            ))}
          </div>
          <SecondaryButton onClick={onAddBag}>Add Bag</SecondaryButton>
        </div>
      </div>

      <div className="mt-6 border-t border-[#eaecf0] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[15px] font-semibold text-[#22292f]">Added Bags</p>
          <p className="text-[12px] font-medium text-[#667085]">Each card represents one barcode and its attached photos.</p>
        </div>
        <div className="mt-3 min-w-0 overflow-x-auto pb-3 [scrollbar-color:#98a2b3_#f2f4f7] [scrollbar-width:thin]">
          {bags.length > 0 ? (
            <div className="flex w-max gap-3">
              {bags.map((bag, index) => (
                <article
                  key={bag.id}
                  className="w-[280px] shrink-0 overflow-hidden rounded-lg border border-[#d5dde2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] sm:w-[300px]"
                >
                  <div className="relative h-28 bg-[#eff6ff]">
                    <div className="absolute inset-0 grid place-items-center bg-[#3b82f6]">
                      <Luggage width={42} height={42} className="text-white/95" />
                    </div>
                    {index === 0 && (
                      <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-[#344054] shadow-sm">
                        Primary photo
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete bag ${bag.barcode}`}
                      title="Delete bag"
                      onClick={() => onDeleteBag(bag.id)}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-md bg-white text-[#b42318] shadow-[0_1px_2px_rgba(16,24,40,0.12)] transition duration-100 ease-linear hover:bg-[#fef3f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d92d20]"
                    >
                      <Trash width={16} height={16} />
                    </button>
                    {bag.photos > 1 && (
                      <BagPhotoGallery barcode={bag.barcode} photoCount={bag.photos}>
                        <button
                          type="button"
                          className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm transition duration-100 ease-linear hover:bg-black/72"
                        >
                          +{bag.photos - 1} photo{bag.photos - 1 === 1 ? "" : "s"}
                        </button>
                      </BagPhotoGallery>
                    )}
                  </div>
                  <div className="grid gap-3 p-3">
                    <div>
                      <p className="text-[12px] font-semibold text-[#667085]">Bag Barcode</p>
                      <p className="mt-0.5 text-[14px] font-semibold text-[#22292f]">{bag.barcode}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                      <span className="rounded-md bg-[#eff6ff] px-2 py-1 text-brand">
                        {bag.photos} photo{bag.photos === 1 ? "" : "s"}
                      </span>
                      <span className="rounded-md bg-[#ecfdf3] px-2 py-1 text-[#027a48]">Ready to add</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-[#cfd8e3] bg-[#fcfcfd] px-4 text-center">
              <div>
                <p className="text-[14px] font-semibold text-[#344054]">No bags added</p>
                <p className="mt-1 text-[12px] font-medium text-[#667085]">
                  Add a bag to continue with the request.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type AddedBag = {
  id: number;
  barcode: string;
  photos: number;
};

type ManagementSource = "customer" | "administrator";

type DeliveryConfiguration = {
  locationSource: ManagementSource;
  slotSource: ManagementSource;
  address: string;
  city: string;
  building: string;
  slot: string;
  coordinates: Coordinates | null;
};

const DELIVERY_SLOTS = [
  "17 Jun 2026, 09:00-11:00",
  "17 Jun 2026, 13:00-15:00",
  "17 Jun 2026, 21:00-23:00",
  "18 Jun 2026, 09:00-11:00",
  "18 Jun 2026, 13:00-15:00",
  "18 Jun 2026, 17:00-19:00",
];

const BAG_PHOTO_COUNTS: Record<number, number> = { 0: 5, 1: 3 };

const INITIAL_BAGS: AddedBag[] = Array.from({ length: 6 }, (_, index) => ({
  id: index + 1,
  barcode: `BAG-11029573${92 + index}`,
  photos: BAG_PHOTO_COUNTS[index] ?? 1,
}));

function SourceToggle({
  value,
  onChange,
  label,
}: {
  value: ManagementSource;
  onChange: (value: ManagementSource) => void;
  label: string;
}) {
  return (
    <Tabs
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as ManagementSource)}
      className="shrink-0"
    >
      <TabsList className="h-8 p-0.5">
        <TabsTab value="administrator" className="h-7 px-3 text-[12px] sm:h-7 sm:text-[12px]">
          Administrator
        </TabsTab>
        <TabsTab value="customer" className="h-7 px-3 text-[12px] sm:h-7 sm:text-[12px]">
          Customer
        </TabsTab>
      </TabsList>
    </Tabs>
  );
}

function SourceStatus({ children }: { children: string }) {
  const isConfirmed = children.toLowerCase().includes("confirmed");

  return (
    <Badge
      variant={isConfirmed ? "success" : "warning"}
      size="lg"
      className="rounded-full px-2.5 font-semibold normal-case"
    >
      {children}
    </Badge>
  );
}

function AddressAndMap({
  value,
  onChange,
}: {
  value: DeliveryConfiguration;
  onChange: (patch: Partial<DeliveryConfiguration>) => void;
}) {
  return (
    <div className="grid content-start gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <FieldControl label="Delivery address" required>
          <TextInput
            aria-label="Delivery address"
            placeholder="Building, street, or national address"
            value={value.address}
            onChange={(event) => onChange({ address: event.target.value })}
          />
        </FieldControl>
        <FieldControl label="City" required>
          <TextInput
            aria-label="Delivery city"
            placeholder="Enter city"
            value={value.city}
            onChange={(event) => onChange({ city: event.target.value })}
          />
        </FieldControl>
        <FieldControl label="Building / unit">
          <TextInput
            aria-label="Building or unit"
            placeholder="e.g., Building 4, Unit 12"
            value={value.building}
            onChange={(event) => onChange({ building: event.target.value })}
          />
        </FieldControl>
      </div>

      <LocationMapPreview
        addressParts={[value.building, value.address, value.city]}
        emptyLabel="The delivery location will appear here"
        coordinates={value.coordinates}
        onUseCurrentLocation={(coordinates) => onChange({ coordinates })}
      />
    </div>
  );
}

function LeftBehindRequestStepTwo({
  configuration,
  onConfigurationChange,
}: {
  configuration: DeliveryConfiguration;
  onConfigurationChange: (patch: Partial<DeliveryConfiguration>) => void;
}) {
  const [flightDepartureDate, setFlightDepartureDate] = useState("");
  const [showAllSlots, setShowAllSlots] = useState(false);
  const showLocationForm = configuration.locationSource === "administrator";
  const showSlotForm = configuration.slotSource === "administrator";
  const selectedSlotIsHidden = DELIVERY_SLOTS.slice(3).includes(configuration.slot);
  const visibleSlots = showAllSlots
    ? DELIVERY_SLOTS
    : selectedSlotIsHidden
      ? [...DELIVERY_SLOTS.slice(0, 3), configuration.slot]
      : DELIVERY_SLOTS.slice(0, 3);
  const locationStatus = configuration.locationSource === "customer"
    ? "Waiting for customer location"
    : configuration.address.trim()
      ? "Location confirmed"
      : "Location pending";
  const slotStatus = configuration.slotSource === "customer"
    ? "Waiting for slot selection"
    : configuration.slot
      ? "Slot confirmed"
      : "Slot pending";

  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Flight Details</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <FieldControl label="World Tracer ID" required>
            <TextInput aria-label="World Tracer ID" placeholder="Enter the WorldTracer reference" />
          </FieldControl>
          <FieldControl label="Flight Code" required>
            <TextInput aria-label="Flight Code" placeholder="e.g., SV 1024" />
          </FieldControl>
          <FieldControl label="Flight departure date" required>
            <DatePicker
              ariaLabel="Flight departure date"
              value={flightDepartureDate}
              onValueChange={setFlightDepartureDate}
            />
          </FieldControl>
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Customer Details</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <FieldControl label="Customer Name" required>
            <TextInput aria-label="Customer Name" placeholder="Enter the customer's full name" />
          </FieldControl>
          <FieldControl label="Customer Phone Number" required>
            <div className="grid grid-cols-[88px_1fr] gap-3">
              <SelectButton>+971</SelectButton>
              <TextInput aria-label="Customer Phone Number" placeholder="e.g., 50 123 4567" />
            </div>
          </FieldControl>
          <FieldControl label="Customer Identification type" required>
            <SelectButton>Select identification type</SelectButton>
          </FieldControl>
          <FieldControl label="Customer identification number" required>
            <TextInput aria-label="Customer identification number" placeholder="Enter the identification number" />
          </FieldControl>
        </div>
      </section>

      <section className="rounded-lg border border-secondary bg-background p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[16px] font-semibold text-brand">Delivery location</h2>
            <SourceStatus>{locationStatus}</SourceStatus>
          </div>
          <SourceToggle
            label="Delivery location source"
            value={configuration.locationSource}
            onChange={(locationSource) => onConfigurationChange({ locationSource })}
          />
        </div>
        <p className="mt-1 text-[13px] font-medium text-muted-foreground">
          Choose who provides the active delivery address for this request.
        </p>

        <div className="mt-4 grid gap-4">
          {showLocationForm && <AddressAndMap value={configuration} onChange={onConfigurationChange} />}
        </div>

        <div className="my-5 border-t border-secondary" />

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[16px] font-semibold text-brand">Delivery slot</h2>
            <SourceStatus>{slotStatus}</SourceStatus>
          </div>
          <SourceToggle
            label="Delivery slot source"
            value={configuration.slotSource}
            onChange={(slotSource) => onConfigurationChange({ slotSource })}
          />
        </div>
        <p className="mt-1 text-[13px] font-medium text-muted-foreground">
          Slot availability continues to follow airport capacity rules.
        </p>

        <div className="mt-4 grid gap-4">
          {showSlotForm && (
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold text-primary">Available delivery slots</p>
                {DELIVERY_SLOTS.length > 3 && (
                  <button
                    type="button"
                    aria-expanded={showAllSlots}
                    onClick={() => setShowAllSlots((current) => !current)}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
                  >
                    {showAllSlots ? "Show less" : `Show ${DELIVERY_SLOTS.length - 3} more`}
                    <ChevronDown
                      width={16}
                      height={16}
                      className={`transition duration-100 ease-linear ${showAllSlots ? "rotate-180" : ""}`}
                    />
                  </button>
                )}
              </div>
              <div className="mt-2 grid gap-2 md:grid-cols-3">
                {visibleSlots.map((slot) => {
                  const index = DELIVERY_SLOTS.indexOf(slot);
                  const selected = configuration.slot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onConfigurationChange({ slot })}
                      className={`rounded-lg border p-3 text-left transition duration-100 ease-linear ${
                        selected ? "border-brand bg-[#eff6ff]" : "border-secondary bg-background hover:bg-primary_hover"
                      }`}
                    >
                      <span className={`text-[13px] font-semibold ${selected ? "text-brand-secondary" : "text-primary"}`}>
                        {slot}
                      </span>
                      <span className="mt-1 block text-[11px] font-medium text-muted-foreground">
                        {index === 2 ? "8 of 12 bags available" : "Capacity available"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Organization Details</h2>
        <div className="mt-4 grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldControl label="Organization" required>
              <SelectButton>Select organization</SelectButton>
            </FieldControl>
            <FieldControl label="Airport" required>
              <SelectButton>Select airport</SelectButton>
            </FieldControl>
            <FieldControl label="Checkout Desk" required>
              <SelectButton>Select checkout desk</SelectButton>
            </FieldControl>
            <FieldControl label="Booking Type" required>
              <SelectButton>Select booking type</SelectButton>
            </FieldControl>
          </div>
          <FieldControl label="Note">
            <textarea
              placeholder="Add handling or delivery notes"
              className="min-h-[132px] resize-none rounded-lg bg-white px-3 py-2 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
            />
          </FieldControl>
        </div>
      </section>
    </div>
  );
}

function FieldControl({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-10 w-full rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function SelectButton({ children }: { children?: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

export function AddLeftBehindRequestBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [bags, setBags] = useState<AddedBag[]>(INITIAL_BAGS);
  const [configuration, setConfiguration] = useState<DeliveryConfiguration>({
    locationSource: "customer",
    slotSource: "customer",
    address: "",
    city: "Jeddah",
    building: "",
    slot: "",
    coordinates: null,
  });
  const hasAddedBag = bags.length > 0;

  const addBag = () => {
    setBags((current) => {
      const nextId = Math.max(0, ...current.map((bag) => bag.id)) + 1;
      return [...current, { id: nextId, barcode: `BAG-11029573${91 + nextId}`, photos: 1 }];
    });
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-col gap-4 border-b border-[#eaecf0] pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <FlowStepper step={step} stepNames={["Luggage", "Request details"]} />
        </div>
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
          {step === 1 ? (
            <SecondaryButton onClick={() => router.push("/left-behind")}>Cancel</SecondaryButton>
          ) : (
            <SecondaryButton onClick={() => setStep(1)}>Back</SecondaryButton>
          )}
          <PrimaryButton
            disabled={step === 1 && !hasAddedBag}
            onClick={() => (step === 1 ? setStep(2) : router.push("/left-behind"))}
          >
            {step === 1 ? "Continue" : "Proceed"}
          </PrimaryButton>
        </div>
      </div>

      <main className="min-w-0">
        {step === 1 ? (
          <LeftBehindRequestStepOne
            bags={bags}
            onAddBag={addBag}
            onDeleteBag={(bagId) => setBags((current) => current.filter((bag) => bag.id !== bagId))}
          />
        ) : (
          <LeftBehindRequestStepTwo
            configuration={configuration}
            onConfigurationChange={(patch) =>
              setConfiguration((current) => ({ ...current, ...patch }))
            }
          />
        )}
      </main>
    </div>
  );
}
