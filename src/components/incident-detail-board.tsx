"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { INCIDENTS, type Incident } from "@/data";

const incidentDetail = {
  severity: "Minor",
  reportedUser: "Hina Driver",
  reportedDate: "16 Oct 24 - 4:03 PM",
  relatedEntityId: "N/A",
  relatedEntityType: "Other",
  name: "Before Concert",
  status: "Closed",
  description:
    "Lorem ipsum dolor sit amet consectetur. Venenatis in donec varius proin facilisis egestas. Pretium ac adipiscing fringilla sit a. Dictumst eu ut risus",
};

const logEntries: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the airport to King Saoud airport", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

const seedMessages = [
  { author: "Zianabi", time: "24 hours ago", content: "@Ayax please update medical document of Ravi’s father" },
  { author: "Wafa", time: "2 hours ago", content: "@Ayax please check new note from GPS team" },
  { author: "Christina", time: "24 hours ago", content: "@Ayax please update medical document of Ravi’s father general document based on the correspondence / permanent address proof" },
  { author: "Wafa", time: "2 hours ago", content: "@Ayax please check new note from GPS team" },
  { author: "Jamil Shinawi", time: "30 min ago", content: "@Ayax please check new note from GPS team" },
];

export function IncidentDetailBoard({ incident, incidentIndex }: { incident: Incident; incidentIndex: number }) {
  const router = useRouter();
  const [messages, setMessages] = useState(seedMessages);
  const [draft, setDraft] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(incidentDetail.description);

  const sendMessage = () => {
    const content = draft.trim();
    if (!content) return;
    setMessages((current) => [...current, { author: "Admin", time: "Just now", content }]);
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[18px] font-semibold text-brand">Incident Informations</h1>
          <Button onClick={() => router.push(`/incidents/${incidentIndex}/edit`)}>Edit</Button>
        </div>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <InformationItem label="Severity" value={incidentDetail.severity} />
          <InformationItem label="Reported User" value={incidentDetail.reportedUser} />
          <InformationItem label="Reported Date" value={incidentDetail.reportedDate} />
          <InformationItem label="Related Entity Id" value={incidentDetail.relatedEntityId} />
          <InformationItem label="Related Entity Type" value={incidentDetail.relatedEntityType} />
        </dl>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[18px] font-semibold text-brand">Incident Details</h2>
        <div className="mt-5 flex flex-wrap items-start gap-x-16 gap-y-5">
          <InformationItem label="Incident name" value={incidentDetail.name} />
          <div><dt className="text-[14px] font-medium text-[#7890a5]">Status</dt><dd className="mt-2"><StatusBadge tone="Critical">{incidentDetail.status}</StatusBadge></dd></div>
        </div>
        <div className="mt-5">
          <p className="text-[14px] font-medium text-[#7890a5]">Description</p>
          {isEditing ? <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 min-h-24 w-full rounded-lg px-3 py-2 text-[14px] font-medium text-[#22292f] outline-none ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand" /> : <p className="mt-2 max-w-5xl text-[14px] font-semibold leading-5 text-[#22292f]">{description}</p>}
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[18px] font-semibold text-brand">Incident Pictures</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {["/bag-photo-black.jpg", "/bag-photo-navy.jpg", "/bag-photo-red.jpg", "/bag-photo-black.jpg"].map((src, index) => <img key={`${src}-${index}`} src={src} alt={`Incident evidence ${index + 1}`} className="h-28 w-full rounded-lg object-cover" />)}
        </div>
      </section>

      <ActivityLog entries={logEntries} />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[18px] font-semibold text-brand">Chat</h2>
        <div className="mt-5 rounded-lg border border-[#f2f4f7] bg-[#fcfcfd] p-3">
          <div className="grid gap-4">
            {messages.map((message, index) => <div key={`${message.author}-${index}`}><p className="text-[12px] font-semibold text-[#98a2b3]">{message.author}<span className="ml-2 font-medium">{message.time}</span></p><p className="mt-1 inline-flex max-w-full rounded-lg border border-[#e4e7ec] bg-white px-3 py-2 text-[12px] font-medium leading-5 text-[#22292f]">{message.content}</p></div>)}
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-[#d0d5dd] ring-inset">
            <input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") sendMessage(); }} placeholder="Write a message" className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[#22292f] outline-none placeholder:text-[#98a2b3]" />
            <button type="button" aria-label="Send message" onClick={sendMessage} disabled={!draft.trim()} className="grid size-7 place-items-center rounded-md text-[#22292f] transition duration-100 ease-linear hover:bg-[#f2f4f7] disabled:cursor-not-allowed disabled:opacity-40"><SendIcon /></button>
          </div>
        </div>
      </section>
    </div>
  );
}

function InformationItem({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[14px] font-semibold text-[#22292f]">{value}</dd></div>;
}

function SendIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 2 11 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
