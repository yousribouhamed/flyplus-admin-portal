"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OTPField, OTPFieldInput } from "@/components/ui/otp-field";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProfileData } from "@/components/profile/profile-data";

type VerificationType = "phone" | "email";

const countryCodes = [
  { value: "+971", label: "🇦🇪 +971" },
  { value: "+966", label: "🇸🇦 +966" },
  { value: "+213", label: "🇩🇿 +213" },
  { value: "+20", label: "🇪🇬 +20" },
  { value: "+1", label: "🇺🇸 +1" },
];

export function ProfileVerificationBoard({ type }: { type: VerificationType }) {
  const router = useRouter();
  const { profile, saveProfile } = useProfileData();
  const [step, setStep] = useState<"contact" | "code">("contact");
  const [value, setValue] = useState("");
  const [countryCode, setCountryCode] = useState("+971");
  const [code, setCode] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState(45);

  useEffect(() => {
    setValue(type === "phone" ? profile.phone : profile.email);
    if (type === "phone") setCountryCode(profile.phoneCode);
  }, [profile, type]);

  useEffect(() => {
    if (step !== "code" || secondsRemaining <= 0) return;
    const timer = window.setTimeout(() => setSecondsRemaining((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [step, secondsRemaining]);

  const normalizedPhone = value.replace(/\D/g, "");
  const isContactValid = type === "phone" ? normalizedPhone.length >= 9 : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const canVerify = code.length === 6;
  const title = type === "phone" ? "Update Phone Number" : "Update Email Address";

  const destination = useMemo(() => {
    if (type === "phone") return `${countryCode} mobile number ending in ${normalizedPhone.slice(-4)}`;
    const [name = "", domain = ""] = value.split("@");
    const maskedName = name.length <= 2 ? `${name.slice(0, 1)}*` : `${name.slice(0, 2)}${"*".repeat(Math.min(6, name.length - 2))}`;
    return `${maskedName}@${domain}`;
  }, [countryCode, normalizedPhone, type, value]);

  function continueToCode() {
    if (!isContactValid) return;
    setCode("");
    setSecondsRemaining(45);
    setStep("code");
  }

  function verify() {
    if (!canVerify) return;
    saveProfile((current) => type === "phone" ? { ...current, phoneCode: countryCode, phone: value } : { ...current, email: value });
    router.push("/profile");
  }

  function goBack() {
    if (step === "code") {
      setStep("contact");
      setCode("");
      return;
    }
    router.push("/profile");
  }

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={title}
        actions={
          <>
            <Button color="secondary" onClick={goBack}>{step === "code" ? "Back" : "Cancel"}</Button>
            <Button disabled={step === "contact" ? !isContactValid : !canVerify} onClick={step === "contact" ? continueToCode : verify}>
              {step === "contact" ? "Continue" : "Verify"}
            </Button>
          </>
        }
      />

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Verify {type === "phone" ? "Phone Number" : "Email Address"}</h2>
        {step === "contact" ? (
          <div className="mt-6 max-w-[560px]">
            {type === "phone" ? (
              <Field>
                <FieldLabel>Phone Number<span className="text-destructive">*</span></FieldLabel>
                <div className="grid gap-2 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <Select value={countryCode} onValueChange={(next) => setCountryCode(String(next ?? "+971"))}>
                    <SelectTrigger size="lg" aria-label="Country code">
                      <SelectValue>{countryCodes.find((option) => option.value === countryCode)?.label}</SelectValue>
                    </SelectTrigger>
                    <SelectPopup>
                      {countryCodes.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                    </SelectPopup>
                  </Select>
                  <Input size="lg" type="tel" inputMode="tel" value={value} onChange={(event) => setValue(event.target.value)} placeholder="(555) 000-0000" />
                </div>
                <FieldDescription>We will send a six-digit verification code to this number.</FieldDescription>
              </Field>
            ) : (
              <Field>
                <FieldLabel>Email Address<span className="text-destructive">*</span></FieldLabel>
                <Input size="lg" type="email" value={value} onChange={(event) => setValue(event.target.value)} placeholder="name@example.com" />
                <FieldDescription>We will send a six-digit verification code to this address.</FieldDescription>
              </Field>
            )}
          </div>
        ) : (
          <div className="mt-6 max-w-[620px]">
            <p className="text-[15px] font-semibold text-[#22292f]">Enter the verification code</p>
            <p className="mt-2 text-[14px] leading-6 text-[#667085]">We sent a six-digit code to {destination}. Enter it below to confirm the change.</p>
            <OTPField value={code} onValueChange={setCode} length={6} size="lg" className="mt-5" aria-label={`${type} verification code`}>
              {Array.from({ length: 6 }).map((_, index) => <OTPFieldInput key={index} />)}
            </OTPField>
            <button
              type="button"
              disabled={secondsRemaining > 0}
              onClick={() => setSecondsRemaining(45)}
              className="mt-4 text-[13px] font-semibold text-brand underline underline-offset-2 transition duration-100 ease-linear hover:brightness-90 disabled:cursor-not-allowed disabled:text-[#98a2b3]"
            >
              {secondsRemaining > 0 ? `Resend code in 0:${String(secondsRemaining).padStart(2, "0")}` : "Resend code"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
