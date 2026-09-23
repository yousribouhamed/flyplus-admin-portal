"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditStatusActions } from "@/components/edit-status-actions";
import {
  AGENT_CONFIG,
  AGENT_TYPES,
  AddInformationStep,
  PersonalInformationStep,
  UploadFilesStep,
  type AgentForm,
  type UploadKey,
} from "@/components/add-agent-board";
import type { Agent, AgentStatus } from "@/data";
import { setFlash } from "@/lib/flash";
import { markDeleted } from "@/lib/deleted-records";

function buildInitialForm(agent: Agent): AgentForm {
  const [firstName = "", ...rest] = agent.name.split(" ");
  const agentType = AGENT_TYPES.includes(agent.role) ? agent.role : "Driver";
  const config = AGENT_CONFIG[agentType] ?? AGENT_CONFIG.Driver;

  return {
    agentType,
    firstName,
    lastName: rest.join(" "),
    gender: "Male",
    phoneCode: "+971",
    phone: agent.contact,
    email: `${agent.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    dob: "04/03/1999",
    nationality: agent.nationality,
    uploads: { license: true, visa: true, idFront: true, idBack: true, passport: true },
    shift: "Afternoon (14:00 - 22:00)",
    vehicle: "",
    airport: "RUH",
    desk: config.step3 === "desk" ? "checkin" : "",
  };
}

export function EditAgentBoard({ agent }: { agent: Agent }) {
  const router = useRouter();
  const [status, setStatus] = useState<AgentStatus>(agent.status);
  const [data, setData] = useState<AgentForm>(() => buildInitialForm(agent));
  const [saving, setSaving] = useState(false);

  const config = AGENT_CONFIG[data.agentType] ?? AGENT_CONFIG.Driver;

  const set = <K extends keyof AgentForm>(key: K, value: AgentForm[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const toggleUpload = (key: UploadKey) =>
    setData((prev) => ({ ...prev, uploads: { ...prev.uploads, [key]: !prev.uploads[key] } }));

  const canSave = useMemo(
    () =>
      data.firstName.trim() !== "" &&
      data.lastName.trim() !== "" &&
      data.phone.trim() !== "" &&
      data.email.trim() !== "" &&
      data.dob.trim() !== "" &&
      data.nationality !== "" &&
      config.uploads.every((key) => data.uploads[key]) &&
      (config.step3 === "vehicle"
        ? data.shift !== "" && data.vehicle !== ""
        : config.step3 === "desk"
          ? data.airport !== "" && data.desk !== ""
          : data.airport !== ""),
    [data, config],
  );

  const goToView = () => router.push(`/agent-management/${encodeURIComponent(agent.id)}`);

  const handleSave = () => {
    if (!canSave) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setFlash(`${agent.name} updated successfully`);
      goToView();
    }, 700);
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Edit Agent"
        actions={
          <>
            <Button color="secondary" onClick={goToView}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!canSave || saving}>
              {saving ? "Saving…" : "Update"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4">
        <PersonalInformationStep
          data={data}
          set={set}
          action={
            <EditStatusActions
              status={status}
              onStatusChange={setStatus}
              statusLabel="Agent status"
              deleteTitle="Agent"
              deleteLabel={agent.name}
              onDeleted={() => {
                setFlash(`${agent.name} deleted successfully`);
                markDeleted("agent", agent.id);
                router.push("/agent-management");
              }}
            />
          }
        />
        <UploadFilesStep uploads={config.uploads} data={data} toggle={toggleUpload} />
        <AddInformationStep kind={config.step3} data={data} set={set} />
      </div>
    </div>
  );
}
