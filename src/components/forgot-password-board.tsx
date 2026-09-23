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
  ResendCode,
  StepProgress,
  SubmitButton,
} from "@/components/auth-shell";
import { Check, Mail } from "@/icons";

/** Copy follows the Recover Password flow in the Fly+ Admin Portal Figma file. */
const STEPS = [
  { title: "Reset password", subtitle: "Enter the email address on your Fly+ account and we'll send you a verification code." },
  { title: "Recover password", subtitle: "Enter the verification code we sent to" },
  { title: "Set a new password", subtitle: "Choose a new password. Make sure it's strong and secure." },
];

const RESEND_SECONDS = 45;

export function ForgotPasswordBoard() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  const passwordValid = PASSWORD_RULES.every((rule) => rule.test(password));
  const confirmMismatch = confirm !== "" && confirm !== password;

  const canContinue =
    step === 0
      ? email.trim() !== ""
      : step === 1
        ? code.length === 6
        : passwordValid && confirm === password;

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
    setTimeout(() => setDone(true), 700);
  }

  // Changing a password is worth confirming — sending the user straight back to
  // a login screen leaves them unsure whether it actually took effect.
  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
          <Check width={28} height={28} />
        </span>
        <h1 className="mt-5 text-[26px] font-bold tracking-tight text-[#101828]">Password updated</h1>
        <p className="mt-2 text-[14px] font-medium leading-6 text-[#667085]">
          You can now sign in to the console with your new password.
        </p>
        <div className="mt-7">
          <SubmitButton onClick={() => router.push("/login")}>Back to sign in</SubmitButton>
        </div>
      </div>
    );
  }

  const active = STEPS[step];

  return (
    <form onSubmit={onSubmit} noValidate>
      <AuthHeading
        title={active.title}
        subtitle={step === 1 ? `${active.subtitle} ${email}.` : active.subtitle}
      />

      <StepProgress current={step} total={STEPS.length} />

      {step === 0 && (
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
            <PasswordField
              label="New password"
              autoComplete="new-password"
              autoFocus
              placeholder="Enter a new password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              invalid={password !== "" && !passwordValid}
            />
            <PasswordField
              label="Confirm new password"
              autoComplete="new-password"
              placeholder="Re-enter the new password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              invalid={confirmMismatch}
            />
          </div>

          {confirmMismatch && (
            <p className="mt-2 text-[13px] font-medium text-[#d92d20]">Both passwords must match.</p>
          )}

          <PasswordRules password={password} />
        </>
      )}

      <div className="mt-6">
        <SubmitButton disabled={!canContinue || submitting}>
          {step === 0 ? "Send verification code" : step === 1 ? "Verify code" : submitting ? "Updating password…" : "Update password"}
        </SubmitButton>
      </div>

      {step > 0 && <BackButton onClick={() => setStep((current) => current - 1)} />}

      <p className="mt-5 text-center text-[14px] font-medium text-[#667085]">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-brand transition duration-100 ease-linear hover:brightness-90">
          Sign in
        </Link>
      </p>
    </form>
  );
}
