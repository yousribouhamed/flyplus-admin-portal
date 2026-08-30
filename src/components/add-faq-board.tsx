"use client";

import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { FlowPageHeader } from "@/components/flow-page-header";
import { HelpCenterDeleteAction } from "@/components/help-center-delete-action";
import { ChevronDown } from "@/icons";
import type { HelpFaq } from "@/data";

function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-brand px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function FieldControl({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="min-h-[132px] resize-none rounded-lg bg-white px-3 py-2 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function CategorySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <span className="relative block">
      <select
        aria-label="FAQ category"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
      >
        <option>General</option>
        <option>Bookings</option>
        <option>Baggage</option>
        <option>Payments</option>
        <option>Delivery</option>
      </select>
      <ChevronDown
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#667085]"
      />
    </span>
  );
}

function AddArabicLink({
  isExpanded,
  onClick,
}: {
  isExpanded: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      onClick={onClick}
      className="w-fit text-[14px] font-medium text-brand transition duration-100 ease-linear hover:brightness-90"
    >
      {isExpanded ? "Remove Arabic" : "+ Add Arabic"}
    </button>
  );
}

export function AddFaqBoard({ faq }: { faq?: HelpFaq }) {
  const router = useRouter();
  const returnHref = "/help-center?tab=faqs";
  const isEdit = Boolean(faq);
  const [category, setCategory] = useState("General");
  const [question, setQuestion] = useState(faq?.question ?? "");
  const [answer, setAnswer] = useState(
    [faq?.answer, ...(faq?.bullets?.map((item) => `• ${item}`) ?? [])]
      .filter(Boolean)
      .join("\n"),
  );
  const [arabicFields, setArabicFields] = useState({
    category: false,
    question: false,
    answer: false,
  });
  const [arabicCategory, setArabicCategory] = useState("");
  const [arabicQuestion, setArabicQuestion] = useState("");
  const [arabicAnswer, setArabicAnswer] = useState("");
  const isValid = Boolean(category && question.trim() && answer.trim());
  const toggleArabicField = (field: keyof typeof arabicFields) => {
    setArabicFields((current) => ({ ...current, [field]: !current[field] }));
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={isEdit ? "Edit FAQ" : "Add FAQ"}
        description={isEdit
          ? "Update the question, answer, or category shown in the Help Center."
          : "Create a searchable answer for a common customer question."}
        actions={
          <>
          {isEdit && (
            <HelpCenterDeleteAction
              type="FAQ"
              label={faq?.question ?? question}
              onDeleted={() => router.push(returnHref)}
            />
          )}
          <SecondaryButton onClick={() => router.push(returnHref)}>Cancel</SecondaryButton>
          <PrimaryButton disabled={!isValid} onClick={() => router.push(returnHref)}>
            {isEdit ? "Save Changes" : "Add FAQ"}
          </PrimaryButton>
          </>
        }
      />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[780px] gap-5">
          <div className="grid gap-2">
            <FieldControl label="Category (English)" required>
              <CategorySelect value={category} onChange={setCategory} />
            </FieldControl>
            {arabicFields.category && (
              <FieldControl label="Category (Arabic)">
                <TextInput
                  dir="rtl"
                  aria-label="Category in Arabic"
                  placeholder="أدخل التصنيف"
                  value={arabicCategory}
                  onChange={(event) => setArabicCategory(event.target.value)}
                />
              </FieldControl>
            )}
            <AddArabicLink
              isExpanded={arabicFields.category}
              onClick={() => toggleArabicField("category")}
            />
          </div>

          <div className="grid gap-2">
            <FieldControl label="Question (English)" required>
              <TextInput
                aria-label="Question in English"
                placeholder="Enter the question customers will see"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              />
            </FieldControl>
            {arabicFields.question && (
              <FieldControl label="Question (Arabic)">
                <TextInput
                  dir="rtl"
                  aria-label="Question in Arabic"
                  placeholder="اكتب السؤال"
                  value={arabicQuestion}
                  onChange={(event) => setArabicQuestion(event.target.value)}
                />
              </FieldControl>
            )}
            <AddArabicLink
              isExpanded={arabicFields.question}
              onClick={() => toggleArabicField("question")}
            />
          </div>

          <div className="grid gap-2">
            <FieldControl label="Answer (English)" required>
              <TextArea
                aria-label="Answer in English"
                placeholder="Enter the answer"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
              />
            </FieldControl>
            {arabicFields.answer && (
              <FieldControl label="Answer (Arabic)">
                <TextArea
                  dir="rtl"
                  aria-label="Answer in Arabic"
                  placeholder="أدخل الإجابة"
                  value={arabicAnswer}
                  onChange={(event) => setArabicAnswer(event.target.value)}
                />
              </FieldControl>
            )}
            <AddArabicLink
              isExpanded={arabicFields.answer}
              onClick={() => toggleArabicField("answer")}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
