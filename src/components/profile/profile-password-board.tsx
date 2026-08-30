"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { InfoCircle } from "@/icons";

export function ProfilePasswordBoard() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const canUpdate = currentPassword.length > 0 && newPassword.length >= 8 && confirmPassword.length > 0 && !mismatch;

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Update Password"
        actions={
          <>
            <Button color="secondary" onClick={() => router.push("/profile")}>Cancel</Button>
            <Button disabled={!canUpdate} onClick={() => router.push("/profile")}>Update Password</Button>
          </>
        }
      />

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <Alert variant="info" className="max-w-[760px]">
          <InfoCircle />
          <AlertTitle>Updating your password will sign you out of all devices.</AlertTitle>
          <AlertDescription>You will need to sign in again using your new password.</AlertDescription>
        </Alert>

        <div className="mt-6 grid max-w-[560px] gap-5">
          <PasswordField label="Current Password" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
          <PasswordField label="New Password" value={newPassword} onChange={setNewPassword} description="Use at least 8 characters." autoComplete="new-password" />
          <PasswordField label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} invalid={mismatch} errorMessage={mismatch ? "Passwords do not match. Re-enter your new password to confirm." : undefined} autoComplete="new-password" />
        </div>
      </section>
    </div>
  );
}

function PasswordField({ label, value, onChange, description, errorMessage, autoComplete, invalid = false }: { label: string; value: string; onChange: (value: string) => void; description?: string; errorMessage?: string; autoComplete: string; invalid?: boolean }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;

  return (
    <Field>
      <FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel>
      <InputGroup>
        <InputGroupInput size="lg" type={visible ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={invalid || undefined} autoComplete={autoComplete} />
        <InputGroupAddon align="inline-end">
          <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} className="grid size-8 place-items-center rounded-md text-[#667085] transition duration-100 ease-linear hover:bg-[#f2f4f7] hover:text-[#344054]">
            <Icon className="size-4" />
          </button>
        </InputGroupAddon>
      </InputGroup>
      {description && <p className="text-[12px] text-[#667085]">{description}</p>}
      {errorMessage && <p role="alert" className="text-[12px] font-medium text-destructive-foreground">{errorMessage}</p>}
    </Field>
  );
}
