import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AddFaqBoard } from "@/components/add-faq-board";
import { HELP_FAQS } from "@/data";

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ faq: string }>;
}) {
  const { faq } = await params;
  const faqIndex = Number(faq);
  const entry = Number.isInteger(faqIndex) ? HELP_FAQS[faqIndex] : undefined;

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center?tab=faqs" },
        { label: entry.question },
        { label: "Edit" },
      ]}
    >
      <AddFaqBoard faq={entry} />
    </AppShell>
  );
}
