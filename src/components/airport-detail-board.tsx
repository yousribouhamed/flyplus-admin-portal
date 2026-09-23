"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { Tabs } from "@/components/base/tabs";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { deleteAirport } from "@/lib/airport-store";

type Airport = {
  name: string;
  contact: string;
  city: string;
  employees: number;
};

const auditLog: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the airport details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "assigned two employees", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the city to Riyadh", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the airport contact details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
  { actor: "Ayax", action: "updated the airport notification email", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

const agents = [
  { name: "Michael Rizk", phone: "+971588925582", id: "729" },
  { name: "Zainabi Farha", phone: "+971525207431", id: "792" },
];

export function AirportDetailBoard({ airport }: { airport: Airport }) {
  const router = useRouter();
  const [tab, setTab] = useState("details");

  return (
    <div className="flex flex-col gap-6 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(String(key))} className="w-fit">
        <Tabs.List type="button-minimal" aria-label="Airport details sections">
          <Tabs.Item id="details">Details</Tabs.Item>
          <Tabs.Item id="desks">Desks</Tabs.Item>
          <Tabs.Item id="runners">Runners</Tabs.Item>
        </Tabs.List>
      </Tabs>

      <section className="flex items-center justify-between gap-4 rounded-xl border border-[#d5dde2] bg-white px-5 py-4">
        <h1 className="text-[18px] font-semibold text-brand">{airport.name}</h1>
        <DetailPageActions
          onEdit={() => router.push(`/airport/${encodeURIComponent(airport.name)}/edit`)}
          deleteTitle="Airport"
          deleteLabel={airport.name}
          onDeleted={() => {
            deleteAirport(airport.name);
            router.push("/airport");
          }}
        />
      </section>

      {tab === "details" && <DetailsTab airport={airport} />}
      {tab === "desks" && <DesksTab />}
      {tab === "runners" && <RunnersTab count={airport.employees} />}
    </div>
  );
}

function DetailsTab({ airport }: { airport: Airport }) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
      <h2 className="text-[18px] font-semibold text-brand">Airport details</h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Contact details" value={airport.contact} />
        <Detail label="Number of employees added" value={String(airport.employees)} />
        <Detail label="Airport city & country" value={`${airport.city.toUpperCase()}, Saudi Arabia`} />
      </dl>
      <Logs />
    </section>
  );
}

function DesksTab() {
  return (
    <div className="grid gap-4">
      <DeskCard title="Check-in Desk" name="King Khalid Check-in Desk" open={false} />
      <DeskCard title="Check-out Desk" name="King Khalid Check-out Desk" open />
    </div>
  );
}

function RunnersTab({ count }: { count: number }) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
      <h2 className="text-[18px] font-semibold text-brand">Runners</h2>
      <dl className="mt-6">
        <Detail label="Number of employees added" value={String(count)} />
      </dl>
      <AgentList className="mt-6" agents={[...agents, ...agents, ...agents]} />
    </section>
  );
}

function DeskCard({ title, name, open }: { title: string; name: string; open: boolean }) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold text-brand">{title}</h2>
        <div className="flex items-center gap-2">
          <Button color="secondary">Add Agent</Button>
          <Button color="secondary">Edit</Button>
        </div>
      </div>
      <dl className="mt-6 grid gap-6 sm:grid-cols-2">
        <Detail label="Desk name" value={name} />
        <Detail label="Number of employees added" value="2" />
      </dl>
      {open && <AgentList className="mt-6" agents={agents} />}
    </section>
  );
}

function AgentList({ agents: entries, className = "" }: { agents: typeof agents; className?: string }) {
  return (
    <Accordion defaultValue={["agents"]} className={`rounded-lg bg-[#f1f6ff] px-4 ${className}`}>
      <AccordionItem value="agents" className="border-0">
        <AccordionTrigger className="py-4 text-[14px] font-semibold text-[#667085] hover:no-underline">Agents</AccordionTrigger>
        <AccordionContent className="pb-3">
          <div className="grid gap-3">
            {entries.map((agent, index) => (
              <div key={`${agent.id}-${index}`} className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#22292f]">{agent.name}</p>
                  <p className="mt-0.5 text-[13px] text-[#475467]">{agent.phone}</p>
                </div>
                <span className="text-[13px] font-semibold text-[#344054]">ID {agent.id}</span>
              </div>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function Logs() {
  return (
    <div className="mt-8 border-t border-[#eaecf0] pt-6">
      <ActivityLog entries={auditLog} className="border-0 p-0" />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>;
}
