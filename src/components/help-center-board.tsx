"use client";

import { useState, type FC, type ReactNode, type SVGProps } from "react";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { StatusBadge } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { HELP_CONTACTS, HELP_FAQS, HELP_POLICIES, type HelpContact } from "@/data";
import { Book, ChevronDown, Clock, Globe, Mail, Plus, Search } from "@/icons";

type HelpTab = "policies" | "faqs" | "contact" | "articles";

const tabs: Array<{ id: HelpTab; label: string }> = [
  { id: "faqs", label: "FAQs" },
  { id: "policies", label: "Policies" },
  { id: "articles", label: "Articles" },
  { id: "contact", label: "Contact & Support" },
];

const helpTabDescriptions: Record<HelpTab, string> = {
  faqs: "Short, searchable answers to common customer questions.",
  policies: "Official policies and legal information presented as formatted text.",
  articles:
    "Detailed informational content with optional PDF attachments and downloadable documents.",
  contact: "Customer support contact details, working hours, and communication channels.",
};

const articles = [
  {
    category: "Luggage",
    title: "Traveling with Special Baggage",
    description:
      "Learn how to prepare oversized, fragile, and special items for travel. Review the latest health requirements and regional regulations before your trip to avoid delays at the airport.",
    meta: "2 PDFs · 2 active",
    updated: "2026-05-18",
  },
  {
    category: "Payments",
    title: "Refunds & Cancellations",
    description:
      "Understand how refunds are processed, the cancellation windows for each booking type, and how to request a reschedule. Download the full policy for detailed terms.",
    meta: "1 PDF · 1 active",
    updated: "2026-04-30",
  },
  {
    category: "General",
    title: "Airport Pickup Checklist",
    description:
      "A quick checklist to make your airport pickup smooth: required documents, where to meet your driver, and what to do if your flight is delayed.",
    meta: "0 PDFs",
    updated: "2026-06-02",
  },
];

function SearchField({ placeholder }: { placeholder: string }) {
  return (
    <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
      <Search width={16} height={16} className="text-[#98a2b3]" />
      <input
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
      />
    </div>
  );
}

function FilterSelect({ children }: { children: ReactNode }) {
  return (
    <button className="flex h-10 min-w-[170px] items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#1f232c]" />
    </button>
  );
}

export function HelpCenterBoard() {
  const [selectedTab, setSelectedTab] = useState<HelpTab>("faqs");

  const addLabel =
    selectedTab === "policies"
      ? "Add Policies"
      : selectedTab === "faqs"
        ? "Add FAQ"
        : selectedTab === "contact"
          ? "Add Entry"
          : "Add Article";

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Row 1: search + primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {selectedTab === "policies" && <SearchField placeholder="Search Policies" />}
        {selectedTab === "faqs" && <SearchField placeholder="Search FAQs .." />}
        {selectedTab === "contact" && <span aria-hidden />}
        {selectedTab === "articles" && <span aria-hidden />}
        <Button iconLeading={Plus}>{addLabel}</Button>
      </div>

      {/* Row 2: tabs (left) + filters (right) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          selectedKey={selectedTab}
          onSelectionChange={(key) => setSelectedTab(key as HelpTab)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Help center sections"
            className="w-fit self-start"
          >
            {tabs.map((tab) => (
              <Tabs.Item key={tab.id} id={tab.id}>
                {tab.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>

        {selectedTab === "faqs" && <FilterSelect>All Categories</FilterSelect>}
      </div>

      <p className="-mt-3 max-w-[720px] text-[14px] font-medium leading-5 text-[#667085]">
        {helpTabDescriptions[selectedTab]}
      </p>

      {selectedTab === "policies" && <PoliciesView />}
      {selectedTab === "faqs" && <FaqsView />}
      {selectedTab === "contact" && <ContactView />}
      {selectedTab === "articles" && <ArticlesView />}
    </div>
  );
}

function PoliciesView() {
  return (
    <>
      <div className="flex flex-col gap-3">
        {HELP_POLICIES.map((policy) => (
          <article
            key={policy.title}
            className="relative rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <Book width={16} height={16} className="shrink-0 text-[#667085]" />
                <h2 className="text-[16px] font-semibold text-[#22292f]">{policy.title}</h2>
                <StatusBadge tone="On Track">{policy.status}</StatusBadge>
                <span className="inline-flex h-7 items-center rounded-full bg-white px-2.5 text-[13px] font-medium text-[#22292f] ring-1 ring-[#d0d5dd] ring-inset">
                  {policy.version}
                </span>
              </div>
              <TableActionsMenu label={policy.title} />
            </div>

            <p className="mt-3 text-[14px] font-medium text-[#667085]">{policy.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] font-medium text-[#667085]">
              <span>Effective: {policy.effective}</span>
              <span>Created: {policy.created}</span>
              <span>Last modified: {policy.lastModified}</span>
              <button className="inline-flex items-center gap-1.5 font-semibold text-[#22292f]">
                <Clock width={14} height={14} />
                View logs
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function FaqsView() {
  const [expandedQuestion, setExpandedQuestion] = useState(HELP_FAQS[0]?.question ?? "");

  return (
    <>
      <div className="flex flex-col gap-3">
        {HELP_FAQS.map((faq) => (
          <FaqCard
            key={faq.question}
            faq={faq}
            isExpanded={expandedQuestion === faq.question}
            onToggleExpanded={() =>
              setExpandedQuestion((current) => (current === faq.question ? "" : faq.question))
            }
          />
        ))}
      </div>
    </>
  );
}

function FaqCard({
  faq,
  isExpanded,
  onToggleExpanded,
}: {
  faq: (typeof HELP_FAQS)[number];
  isExpanded: boolean;
  onToggleExpanded: () => void;
}) {
  return (
    <article className="relative rounded-xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <h2 className="flex min-w-0 items-center gap-2 text-[16px] font-semibold text-[#101828]">
          <Globe width={16} height={16} className="shrink-0 text-[#101828]" />
          <span>{faq.question}</span>
        </h2>

        <div className="flex shrink-0 items-center gap-1">
          <TableActionsMenu label={faq.question} />
          <button
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse FAQ" : "Expand FAQ"}
            onClick={onToggleExpanded}
            className="grid size-8 place-items-center rounded-md text-[#667085] transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
          >
            <ChevronDown
              width={18}
              height={18}
              className={`transition duration-100 ease-linear ${isExpanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {isExpanded && faq.answer && (
        <div className="mt-4 text-[15px] font-medium leading-7 text-[#667085]">
          <p>{faq.answer}</p>
          {faq.bullets && (
            <ul className="mt-4 list-disc pl-6">
              {faq.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}

function ContactView() {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {HELP_CONTACTS.map((contact) => (
          <ContactCard key={contact.title} contact={contact} />
        ))}
      </div>
    </>
  );
}

function ContactCard({
  contact,
}: {
  contact: HelpContact;
}) {
  const Icon = contactIcon[contact.type];

  return (
    <article className="relative flex gap-4 rounded-xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e0f2fe] text-brand">
        <Icon width={18} height={18} />
      </span>
      <div className="min-w-0 flex-1 pr-8">
        <h2 className="text-[16px] font-medium text-[#22292f]">{contact.title}</h2>
        <p className="mt-3 truncate text-[15px] font-medium text-[#667085]">{contact.value}</p>
        <span className="mt-3 inline-flex h-7 items-center rounded-full bg-[#1f232c] px-3 text-[13px] font-medium text-white">
          {contact.tag}
        </span>
      </div>

      <div className="absolute right-3 top-3">
        <TableActionsMenu label={contact.title} />
      </div>
    </article>
  );
}

function ArticlesView() {
  return (
    <div className="flex flex-col gap-3">
      {articles.map((article) => (
        <article
          key={article.title}
          className="rounded-xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex h-7 items-center rounded-full bg-[#1f232c] px-3 text-[13px] font-medium text-white">
                  {article.category}
                </span>
                <h2 className="text-[16px] font-semibold text-[#22292f]">{article.title}</h2>
              </div>
              <p className="mt-4 max-w-[1120px] text-[15px] font-medium leading-7 text-[#667085]">
                {article.description}
              </p>
              <p className="mt-4 text-[14px] font-medium text-[#667085]">
                {article.meta} · Updated {article.updated}
              </p>
            </div>
            <TableActionsMenu label={article.title} />
          </div>
        </article>
      ))}
    </div>
  );
}

const contactIcon: Record<HelpContact["type"], FC<SVGProps<SVGSVGElement>>> = {
  email: Mail,
  phone: Globe,
  website: Globe,
};
