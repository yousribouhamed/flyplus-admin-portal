"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/base/button";
import type { TravelAgency } from "@/data";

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

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-[#22292f]">{value}</div>
    </div>
  );
}

const documents = [
  { name: "document.pdf", size: "516.34KB" },
  { name: "conclusion.xlsx", size: "344.6KB" },
];

function FileTypeIcon() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#eaecf0] bg-white text-[#667085]">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function DownloadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3v12m0 0 4-4m-4 4-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function DocumentsList() {
  return (
    <div className="grid gap-3">
      <p className="text-[14px] font-medium text-[#7890a5]">Agency Documents</p>
      {documents.map((doc) => (
        <div
          key={doc.name}
          className="flex items-center justify-between gap-3 rounded-xl border border-[#eaecf0] px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <FileTypeIcon />
            <div>
              <p className="text-[14px] font-semibold text-[#22292f]">{doc.name}</p>
              <p className="text-[13px] font-medium text-[#98a2b3]">{doc.size}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label={`Download ${doc.name}`}
            className="grid size-9 place-items-center rounded-lg text-[#475467] transition duration-100 ease-linear hover:bg-black/[0.04]"
          >
            <DownloadIcon />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ViewAgencyBoard({ agency }: { agency: TravelAgency }) {
  const initials = agency.agency
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <InfoCard title="Agency Details" action={<Button>Edit</Button>}>
        <div className="flex flex-wrap items-start gap-x-10 gap-y-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e9d7fe] text-[15px] font-semibold text-[#6941c6]">
              {initials}
            </span>
            <Field label="Agency Name" value={agency.agency} />
          </div>
          <Field label="Branch Name" value={agency.branch} />
          <Field label="Country" value={agency.country} />
          <Field label="City" value={agency.city} />
        </div>
        <div className="mt-5">
          <DocumentsList />
        </div>
      </InfoCard>

      <InfoCard title="Contact Details" action={<Button>Edit</Button>}>
        <div className="flex flex-wrap items-start gap-x-16 gap-y-5">
          <Field label="Primary Contact Name" value={agency.contact} />
          <Field label="Email" value="yybouhamed@gmail.com" />
          <Field label="Phone Number" value="+97158627193" />
        </div>
        <div className="mt-5">
          <DocumentsList />
        </div>
      </InfoCard>
    </div>
  );
}
