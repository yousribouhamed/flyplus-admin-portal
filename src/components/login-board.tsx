"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/base/tabs";
import {
  AuthHeading,
  FloatingField,
  PasswordField,
  PhoneField,
  SubmitButton,
} from "@/components/auth-shell";
import { Mail, Shield } from "@/icons";

type Method = "email" | "phone";

export function LoginBoard() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("email");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const identifierValid =
    method === "email" ? email.trim() !== "" : phone.replace(/\D/g, "").length >= 9;
  const canSubmit = identifierValid && password !== "";

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setTimeout(() => router.push("/"), 700);
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <AuthHeading title="Sign in to the console" subtitle="Use your Fly+ staff account to continue." />

      {/* Only the identifier changes between the two — the password, the
          remember-me row and the button stay put so switching feels like
          swapping one field, not changing screen. */}
      <Tabs
        selectedKey={method}
        onSelectionChange={(key) => setMethod(key as Method)}
        className="mb-4"
      >
        {/* The Tabs root is `flex w-full flex-col`, so centring has to happen
            on the list itself — justify-* on the root only moves it vertically. */}
        <Tabs.List type="button-minimal" aria-label="Sign in method" className="mx-auto w-fit">
          <Tabs.Item id="email">Email</Tabs.Item>
          <Tabs.Item id="phone">Phone number</Tabs.Item>
        </Tabs.List>
      </Tabs>

      <div className="grid gap-3">
        {method === "email" ? (
          <FloatingField
            label="Work email"
            type="email"
            autoComplete="email"
            placeholder="name@flyplus.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            leading={<Mail width={18} height={18} className="shrink-0 text-[#98a2b3]" />}
          />
        ) : (
          <PhoneField
            code={phoneCode}
            onCodeChange={setPhoneCode}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        )}

        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <div className="mt-3 mb-6 flex items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#475467]">
          <input
            type="checkbox"
            className="size-4 rounded border-[#d0d5dd] text-brand accent-[#207ce1] focus:ring-brand"
          />
          Keep me signed in
        </label>
        <Link
          href="/forgot-password"
          className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90"
        >
          Forgot password?
        </Link>
      </div>

      <SubmitButton disabled={!canSubmit || submitting}>
        {submitting ? "Signing in…" : "Sign in"}
      </SubmitButton>

      <p className="mt-5 text-center text-[14px] font-medium text-[#667085]">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-brand transition duration-100 ease-linear hover:brightness-90">
          Request access
        </Link>
      </p>

      {/* Admin-specific: this is an internal console, so say so. */}
      <p className="mt-8 flex items-start justify-center gap-2 text-[12px] font-medium leading-5 text-[#98a2b3]">
        <Shield width={14} height={14} className="mt-0.5 shrink-0" />
        Staff access only. Activity in this console is logged and audited.
      </p>
    </form>
  );
}
