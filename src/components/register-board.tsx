"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AuthHeading,
  AuthOtpField,
  BackButton,
  FloatingField,
  PASSWORD_RULES,
  PasswordField,
  PasswordRules,
  PhoneField,
  ResendCode,
  StepProgress,
  SubmitButton,
} from "@/components/auth-shell";
import { Mail, Shield } from "@/icons";

const STEPS = [
  { title: "Verify your invitation", subtitle: "Fly+ console access is invite-only. Enter the code from your invitation and the phone number it was sent to." },
  { title: "Enter your code", subtitle: "We sent a 6-digit code to" },
  { title: "Set up your account", subtitle: "Last step — your work email and a password for signing in." },
];

const RESEND_SECONDS = 45;

export function RegisterBoard() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [invite, setInvite] = useState("");
  const [phoneCode, setPhoneCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  const passwordValid = PASSWORD_RULES.every((rule) => rule.test(password));
  const phoneValid = phone.replace(/\D/g, "").length >= 9;

  const canContinue =
    step === 0
      ? invite.trim() !== "" && phoneValid
      : step === 1
        ? code.length === 6
        : email.trim() !== "" && passwordValid;

  // Countdown only runs while the code step is on screen.
  useEffect(() => {
    if (step !== 1 || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, secondsLeft]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canContinue) return;

    if (step === 0) {
      setSecondsLeft(RESEND_SECONDS);
      setStep(1);
      return;
    }
    if (step === 1) {
      setStep(2);
      return;
    }

    setSubmitting(true);
    setTimeout(() => router.push("/"), 700);
  }

  const active = STEPS[step];

  return (
    <form onSubmit={onSubmit} noValidate>
      <AuthHeading
        title={active.title}
        subtitle={step === 1 ? `${active.subtitle} ${phoneCode} ${phone}.` : active.subtitle}
      />

      <StepProgress current={step} total={STEPS.length} />

      {step === 0 && (
        <div className="grid gap-3">
          <FloatingField
            label="Invitation number"
            placeholder="e.g. R35V51"
            autoCapitalize="characters"
            autoFocus
            value={invite}
            onChange={(event) => setInvite(event.target.value.toUpperCase())}
            leading={<Shield width={18} height={18} className="shrink-0 text-[#98a2b3]" />}
          />

          <PhoneField
            code={phoneCode}
            onCodeChange={setPhoneCode}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-4">
          <AuthOtpField value={code} onValueChange={setCode} label="Verification code" />

          <ResendCode
            secondsLeft={secondsLeft}
            onResend={() => {
              setCode("");
              setSecondsLeft(RESEND_SECONDS);
            }}
          />
        </div>
      )}

      {step === 2 && (
        <>
          <div className="grid gap-3">
            <FloatingField
              label="Work email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="name@flyplus.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              leading={<Mail width={18} height={18} className="shrink-0 text-[#98a2b3]" />}
            />

            <PasswordField
              label="Password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              invalid={password !== "" && !passwordValid}
            />
          </div>

          <PasswordRules password={password} />
        </>
      )}

      <div className="mt-6">
        <SubmitButton disabled={!canContinue || submitting}>
          {step === 2 ? (submitting ? "Creating account…" : "Create account") : "Continue"}
        </SubmitButton>
      </div>

      {step > 0 && <BackButton onClick={() => setStep((current) => current - 1)} />}

      <p className="mt-5 text-center text-[14px] font-medium text-[#667085]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand transition duration-100 ease-linear hover:brightness-90">
          Sign in
        </Link>
      </p>
    </form>
  );
}
