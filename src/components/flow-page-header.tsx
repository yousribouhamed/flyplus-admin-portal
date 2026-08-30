import type { ReactNode } from "react";

export function FlowPageHeader({ title, description, actions }: { title: string; description?: string; actions: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
      <div className="min-w-0">
        <h1 className="text-[18px] font-semibold text-[#101828]">{title}</h1>
        {description && <p className="mt-1 text-[13px] font-medium text-[#667085]">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </header>
  );
}
