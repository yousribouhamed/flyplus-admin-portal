"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { SERVICE_COVERAGE, type ServiceCoverage } from "@/data";
import {
  readServiceCoverage,
  writeServiceCoverage,
} from "@/lib/service-coverage-store";
import { ChevronDown, InfoCircle } from "@/icons";
import { setFlash } from "@/lib/flash";

const airports = [
  {
    airport: "Prince Mohammad Bin Abdulaziz International Airport",
    location: "Jeddah",
  },
  { airport: "Al-Ahsa International Airport", location: "Damma" },
  { airport: "Ta'if Regional Airport", location: "Taif" },
  { airport: "Gassim Airport", location: "Mecca" },
  { airport: "Ha'il International Airport", location: "Meddinah" },
  { airport: "Abha International Airport", location: "Riyadh" },
];

type FormState = {
  airport: string;
  serviceType: ServiceCoverage["serviceType"];
  inCityRadius: string;
  radius: string;
};
const emptyForm: FormState = {
  airport: "",
  serviceType: "Pickup",
  inCityRadius: "20",
  radius: "30",
};

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <span className="text-[14px] font-semibold text-[#667085]">
      {children}
      {required && <span className="text-[#d92d20]">*</span>}
    </span>
  );
}

function RangePreview({
  inCityRadius,
  radius,
  isValid,
}: {
  inCityRadius: number;
  radius: number;
  isValid: boolean;
}) {
  if (!isValid) {
    return (
      <div className="grid min-h-[300px] place-items-center px-5 text-center text-[14px] font-medium leading-6 text-[#667085]">
        Enter a valid in-city radius and a larger service coverage radius to
        preview fare ranges.
      </div>
    );
  }
  return (
    <div className="grid gap-3 p-4">
      <RangeCard
        title="In-City"
        range={`0-${inCityRadius} KM`}
        fares={["75 SAR", "35 SAR", "20 SAR"]}
      />
      <RangeCard
        title="Province"
        range={`${inCityRadius}-${radius} KM`}
        fares={["145 SAR", "55 SAR", "20 SAR"]}
      />
      <div className="rounded-lg border border-[#e4e7ec] bg-[#f2f4f7] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-semibold text-[#22292f]">
            Outside Coverage
          </span>
          <span className="rounded-full bg-[#1f232c] px-2.5 py-1 text-[12px] font-medium text-white">
            Above {radius} KM
          </span>
        </div>
        <p className="mt-2 text-[14px] font-medium text-[#667085]">
          Not serviceable - falls outside the booking radius.
        </p>
      </div>
    </div>
  );
}

function RangeCard({
  title,
  range,
  fares,
}: {
  title: string;
  range: string;
  fares: string[];
}) {
  return (
    <div className="rounded-lg border border-[#e4e7ec] bg-[#f2f4f7] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-semibold text-[#22292f]">
          {title}
        </span>
        <span className="rounded-full bg-[#1f232c] px-2.5 py-1 text-[12px] font-medium text-white">
          {range}
        </span>
      </div>
      <div className="mt-3 grid gap-1.5 text-[14px] font-medium">
        <div className="flex justify-between text-[#667085]">
          <span>First Bag</span>
          <span className="text-brand">{fares[0]}</span>
        </div>
        <div className="flex justify-between text-[#667085]">
          <span>Second Bag</span>
          <span className="text-brand">{fares[1]}</span>
        </div>
        <div className="flex justify-between text-[#667085]">
          <span>Any Additional Bag</span>
          <span className="text-brand">{fares[2]}</span>
        </div>
      </div>
    </div>
  );
}

export function ServiceCoverageFormBoard({
  coverageId,
}: {
  coverageId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [ready, setReady] = useState(!coverageId);
  const [missingCoverage, setMissingCoverage] = useState(false);

  useEffect(() => {
    if (!coverageId) return;
    const coverage =
      readServiceCoverage().find((item) => item.id === coverageId) ??
      SERVICE_COVERAGE.find((item) => item.id === coverageId);
    if (!coverage) {
      setMissingCoverage(true);
      setReady(true);
      return;
    }
    setForm({
      airport: coverage.airport,
      serviceType: coverage.serviceType,
      inCityRadius: String(coverage.inCityRadius),
      radius: String(coverage.radius),
    });
    setReady(true);
  }, [coverageId]);

  const inCityRadius = Number(form.inCityRadius);
  const radius = Number(form.radius);
  const selectedAirport = airports.find(
    (item) => item.airport === form.airport,
  );
  const isValid =
    Boolean(selectedAirport) &&
    Number.isFinite(inCityRadius) &&
    Number.isFinite(radius) &&
    inCityRadius >= 0 &&
    radius > 0 &&
    radius >= inCityRadius;
  const radiusError =
    form.radius !== "" && form.inCityRadius !== "" && radius < inCityRadius
      ? "Service coverage radius must be equal to or greater than the in-city radius."
      : "";

  const title = coverageId ? "Edit Service Coverage" : "Add Service Coverage";
  const submitLabel = coverageId ? "Update" : "Add Service Coverage";
  const update = (key: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const save = () => {
    if (!isValid || !selectedAirport) return;
    const current = readServiceCoverage();
    const record: ServiceCoverage = {
      id: coverageId ?? `coverage-${Date.now()}`,
      type: "Individual",
      airport: selectedAirport.airport,
      location: selectedAirport.location,
      serviceType: form.serviceType,
      inCityRadius,
      radius,
    };
    const next = coverageId
      ? current.map((item) => (item.id === coverageId ? record : item))
      : [...current, record];
    writeServiceCoverage(next);
    // Both add and update finish on the record itself, not back at the list.
    setFlash(`${record.airport} ${coverageId ? "updated" : "added"} successfully`);
    router.push(`/service-coverage/${encodeURIComponent(record.id)}`);
  };
  const remove = () => {
    if (!coverageId) return;
    writeServiceCoverage(
      readServiceCoverage().filter((item) => item.id !== coverageId),
    );
    setFlash(`${form.airport || coverageId} deleted successfully`);
    router.push("/service-coverage");
  };

  if (!ready)
    return (
      <div className="py-10 text-[14px] font-medium text-[#667085]">
        Loading service coverage...
      </div>
    );
  if (missingCoverage)
    return (
      <div className="grid gap-4 rounded-lg border border-[#d5dde2] bg-white p-6">
        <h1 className="text-[18px] font-semibold text-[#101828]">
          Service coverage not found
        </h1>
        <p className="text-[14px] font-medium text-[#667085]">
          This coverage may have been removed in another session.
        </p>
        <Button
          className="w-fit"
          onClick={() => router.push("/service-coverage")}
        >
          Back to Service Coverage
        </Button>
      </div>
    );

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader title={title} actions={<>
          {coverageId && (
            <EditDeleteAction
              title="Service Coverage"
              label={form.airport || coverageId}
              onDeleted={remove}
            />
          )}
          <Button
            color="secondary"
            onClick={() =>
              router.push(
                coverageId ? `/service-coverage/${encodeURIComponent(coverageId)}` : "/service-coverage",
              )
            }
          >
            Cancel
          </Button>
          <Button disabled={!isValid} onClick={save}>
            {submitLabel}
          </Button>
      </>} />
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div>
            <div className="grid max-w-[510px] gap-5">
              <label className="grid gap-2">
                <FieldLabel required>Airport</FieldLabel>
                <div className="relative">
                  <select
                    value={form.airport}
                    onChange={(event) => update("airport", event.target.value)}
                    className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-10 text-[14px] font-medium text-[#22292f] outline-none ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                  >
                    <option value="">Select airport</option>
                    {airports.map((item) => (
                      <option key={item.airport} value={item.airport}>
                        {item.airport}
                      </option>
                    ))}
                  </select>
                  <ChevronDown aria-hidden="true" width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
                </div>
              </label>
              <label className="grid gap-2">
                <FieldLabel required>Service Type</FieldLabel>
                <div className="relative">
                  <select
                    value={form.serviceType}
                    onChange={(event) =>
                      update("serviceType", event.target.value)
                    }
                    className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-10 text-[14px] font-medium text-[#22292f] outline-none ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                  >
                    <option>Pickup</option>
                    <option>Dropoff</option>
                  </select>
                  <ChevronDown aria-hidden="true" width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
                </div>
              </label>
              <label className="grid gap-2">
                <FieldLabel>In-City Radius (KM)</FieldLabel>
                <input
                  type="number"
                  min="0"
                  value={form.inCityRadius}
                  onChange={(event) =>
                    update("inCityRadius", event.target.value)
                  }
                  placeholder="20"
                  className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                />
                <span className="text-[13px] font-medium text-[#667085]">
                  Bookings within this distance use in-city pricing.
                </span>
              </label>
              <label className="grid gap-2">
                <FieldLabel required>Service Coverage Radius (KM)</FieldLabel>
                <input
                  type="number"
                  min="0"
                  value={form.radius}
                  onChange={(event) => update("radius", event.target.value)}
                  placeholder="30"
                  className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                />
                <span
                  className={
                    radiusError
                      ? "text-[13px] font-medium text-[#d92d20]"
                      : "text-[13px] font-medium text-[#667085]"
                  }
                >
                  {radiusError ||
                    "Maximum distance where bookings can be accepted."}
                </span>
              </label>
            </div>
          </div>
          <aside className="rounded-lg border border-[#d0d5dd] bg-white">
            <div className="flex items-start gap-2 border-b border-[#eaecf0] px-4 py-4">
              <InfoCircle
                width={18}
                height={18}
                className="mt-0.5 shrink-0 text-brand"
              />
              <div>
                <h2 className="text-[16px] font-semibold text-[#22292f]">
                  Pricing Ranges Preview
                </h2>
                <p className="mt-1 text-[14px] font-medium text-[#667085]">
                  Estimated fares update as you adjust coverage ranges.
                </p>
              </div>
            </div>
            <RangePreview
              inCityRadius={inCityRadius}
              radius={radius}
              isValid={isValid}
            />
          </aside>
        </div>
      </section>
    </div>
  );
}
