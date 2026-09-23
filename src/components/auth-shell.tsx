"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { OtpCodeField } from "@/components/otp-code-field";
import { Check, ChevronDown, ChevronLeft, Globe, InfoCircle } from "@/icons";

/* -------------------------------------------------------------------------- */
/*  Split-screen auth shell                                                    */
/*                                                                             */
/*  Left  — brand 3D panel carrying the story (operations, not marketing).     */
/*  Right — the form. Admin staff sign in daily, so this side stays fast,      */
/*          quiet and uncluttered.                                             */
/* -------------------------------------------------------------------------- */

const SLIDES = [
  {
    title: "Every bag, under control",
    body: "Track pickups, drivers and delivery slots across all airports from one operations console.",
  },
  {
    title: "Built for the control tower",
    body: "Live flight status, agent assignments and exceptions — updated as they happen.",
  },
  {
    title: "Resolve before it escalates",
    body: "Spot left-behind bags and at-risk bookings early, and act on them in a couple of clicks.",
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const active = SLIDES[slide];

  return (
    <div className="min-h-screen bg-white p-3 lg:p-4" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-4 lg:min-h-[calc(100vh-2rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* ── Left: 3D brand panel ─────────────────────────────────────── */}
        <aside className="relative hidden overflow-hidden rounded-2xl bg-[#0b3f7d] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/auth-3d-panel.jpg"
            alt=""
            className="absolute inset-0 size-full scale-105 object-cover"
          />
          {/* Legibility gradient — the render leaves its lower third clear. */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,63,125,0.35)_0%,rgba(11,63,125,0)_28%,rgba(8,46,92,0.72)_68%,rgba(6,36,72,0.94)_100%)]" />

          <div className="relative flex h-full flex-col justify-between p-8 xl:p-10">
            <FlyPlusMark tone="light" />

            <div className="max-w-[420px]">
              <h2 className="text-[30px] font-bold leading-[1.15] tracking-tight text-white xl:text-[34px]">
                {active.title}
              </h2>
              <p className="mt-3 text-[15px] font-medium leading-6 text-white/70">{active.body}</p>

              <div className="mt-7 flex items-center gap-2" role="tablist" aria-label="Highlights">
                {SLIDES.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={index === slide}
                    aria-label={item.title}
                    onClick={() => setSlide(index)}
                    className={`h-1.5 rounded-full transition-all duration-200 ease-linear ${
                      index === slide ? "w-9 bg-white" : "w-5 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Right: form ──────────────────────────────────────────────── */}
        <main className="flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <LanguageSelect />
            <a
              href="/help-center"
              className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-[14px] font-semibold text-[#344054] ring-1 ring-[#e4e7ec] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
            >
              <InfoCircle width={16} height={16} className="text-[#98a2b3]" />
              Contact Support
            </a>
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[400px]">{children}</div>
          </div>

          <p className="pb-1 text-center text-[13px] font-medium text-[#98a2b3]">
            Powered by <span className="font-bold tracking-tight text-[#344054]">AHOY</span>
          </p>
        </main>
      </div>
    </div>
  );
}

function LanguageSelect() {
  return (
    <button
      type="button"
      className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#f2f4f7] px-3 text-[14px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-[#eaecf0]"
    >
      <Globe width={16} height={16} className="text-[#667085]" />
      English
      <ChevronDown width={15} height={15} className="text-[#98a2b3]" />
    </button>
  );
}

export function FlyPlusMark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  // The SVG already carries the wordmark — don't repeat it as text.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/fly-plus-logo.svg"
      alt="Fly+"
      className={`h-9 w-auto ${tone === "light" ? "brightness-0 invert" : ""}`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Form primitives — label sits inside the control, matching the existing     */
/*  Fly+ auth screens.                                                        */
/* -------------------------------------------------------------------------- */

export function FloatingField({
  label,
  invalid,
  trailing,
  leading,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; invalid?: boolean; trailing?: ReactNode; leading?: ReactNode }) {
  return (
    <label
      className={`flex h-14 items-center gap-2.5 rounded-xl bg-white px-3.5 ring-1 ring-inset transition duration-100 ease-linear focus-within:ring-2 ${
        invalid ? "ring-[#fda29b] focus-within:ring-[#d92d20]" : "ring-[#d0d5dd] focus-within:ring-brand"
      }`}
    >
      {leading}
      <span className="grid min-w-0 flex-1">
        <span className="text-[11px] font-medium leading-none text-[#98a2b3]">{label}</span>
        <input
          {...props}
          className="mt-1 w-full border-0 bg-transparent p-0 text-[14px] font-semibold text-[#101828] outline-none placeholder:font-medium placeholder:text-[#c4cbd6]"
        />
      </span>
      {trailing}
    </label>
  );
}

export function PasswordField({ label = "Password", ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; invalid?: boolean }) {
  const [shown, setShown] = useState(false);

  return (
    <FloatingField
      {...props}
      label={label}
      type={shown ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="shrink-0 text-[#98a2b3] transition duration-100 ease-linear hover:text-[#475467]"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            {!shown && <path d="m4 4 16 16" />}
          </svg>
        </button>
      }
    />
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-7 text-center">
      <div className="mb-7 flex justify-center">
        <FlyPlusMark />
      </div>
      <h1 className="text-[26px] font-bold tracking-tight text-[#101828]">{title}</h1>
      <p className="mt-2 text-[14px] font-medium leading-6 text-[#667085]">{subtitle}</p>
    </div>
  );
}

export function SubmitButton({ children, ...props }: InputHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...(props as object)}
      type="submit"
      className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand text-[15px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/** Segmented bar + "Step n of m" — the idiom the booking flows already use. */
export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-6 grid gap-2">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
        {Array.from({ length: total }).map((_, index) => (
          <span
            key={index}
            className={`h-1.5 rounded-full transition duration-100 ease-linear ${
              index <= current ? "bg-brand" : "bg-[#eaecf0]"
            }`}
          />
        ))}
      </div>
      <p className="text-[13px] font-semibold text-[#98a2b3]">
        Step {current + 1} of {total}
      </p>
    </div>
  );
}

/**
 * Six code boxes sized for the auth column. A grid (not the primitive's flex)
 * so they divide the form width evenly, and `!` because the primitive sizes
 * itself through `sm:in-[[data-slot=otp-field]]:size-*` variants that plain
 * utilities can't outrank.
 */
export function AuthOtpField({
  value,
  onValueChange,
  label,
}: {
  value: string;
  onValueChange: (next: string) => void;
  label: string;
}) {
  return <OtpCodeField value={value} onValueChange={onValueChange} label={label} />;
}

/** "Resend code in 30s" → "Resend code". Shared by register and password reset. */
export function ResendCode({
  secondsLeft,
  onResend,
}: {
  secondsLeft: number;
  onResend: () => void;
}) {
  return (
    <button
      type="button"
      disabled={secondsLeft > 0}
      onClick={onResend}
      className="justify-self-center text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90 disabled:cursor-not-allowed disabled:text-[#98a2b3]"
    >
      {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
    </button>
  );
}

/** Back to the previous step — appears from step 2 onward in both auth flows. */
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold text-[#475467] transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <ChevronLeft width={16} height={16} />
      Back
    </button>
  );
}

/** The password rules shown on reset-password and register. */
export const PASSWORD_RULES = [
  { label: "Between 8 and 50 characters", test: (value: string) => value.length >= 8 && value.length <= 50 },
  { label: "Contains at least 1 numeric character", test: (value: string) => /\d/.test(value) },
  { label: "Contains at least 1 capital letter", test: (value: string) => /[A-Z]/.test(value) },
];

export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="mt-3.5 grid gap-1.5">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.label}
            className={`flex items-center gap-2 text-[13px] font-medium transition duration-100 ease-linear ${
              met ? "text-[#067647]" : "text-[#98a2b3]"
            }`}
          >
            <Check width={14} height={14} className="shrink-0" />
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}

/** Dial codes shared by the auth flows and the booking flows. */
export const PHONE_CODES = ["+966", "+971", "+973", "+974", "+965"];

/** Phone number with its dial code tucked into the field's leading slot. */
export function PhoneField({
  code,
  onCodeChange,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  code: string;
  onCodeChange: (next: string) => void;
}) {
  return (
    <FloatingField
      {...props}
      label="Phone number"
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="5X XXX XXXX"
      leading={
        <span className="relative shrink-0">
          <select
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            aria-label="Country code"
            className="h-8 appearance-none rounded-lg bg-[#f2f4f7] pl-2.5 pr-7 text-[14px] font-semibold text-[#344054] outline-none transition duration-100 ease-linear hover:bg-[#eaecf0] focus-visible:ring-2 focus-visible:ring-brand"
          >
            {PHONE_CODES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <ChevronDown
            width={14}
            height={14}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#98a2b3]"
          />
        </span>
      }
    />
  );
}
