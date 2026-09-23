"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { FlowPageHeader } from "@/components/flow-page-header";
import type { KnowledgeCategory } from "@/components/knowledge-category-data";
import { setFlash } from "@/lib/flash";
import { markDeleted } from "@/lib/deleted-records";

const CATEGORY_COLORS = ["#4f7ee8", "#7c55e7", "#50b4ce", "#f0a938", "#56b986", "#e5534b", "#5d5de6"];

export function KnowledgeCategoryFormBoard({ category }: { category?: KnowledgeCategory }) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0]);
  const isEditing = Boolean(category);

  const returnHref = category
    ? `/knowledge-base/categories/${category.slug}`
    : "/knowledge-base?tab=categories";

  return (
    <div
      className="min-h-full bg-[#ffffff] pb-8 text-[#101828] [color-scheme:only_light]"
      style={{ fontFamily: "var(--font-ui)", backgroundColor: "#ffffff", colorScheme: "only light" }}
    >
      <FlowPageHeader
        title={isEditing ? "Edit Category" : "Add Category"}
        description={isEditing
          ? "Update how this category is presented across the knowledge base."
          : "Create a category to keep knowledge base documents organized."}
        actions={
          <>
          {isEditing && (
            <EditDeleteAction
              title="Category"
              label={category?.name ?? name}
              onDeleted={() => {
                if (category) markDeleted("category", category.slug);
                setFlash(`${category?.name ?? name} deleted successfully`);
                router.push("/knowledge-base?tab=categories");
              }}
            />
          )}
          <Button color="secondary" onClick={() => router.push(returnHref)}>Cancel</Button>
          <Button
            disabled={!name.trim()}
            onClick={() => {
              setFlash(`${name} ${isEditing ? "updated" : "added"} successfully`);
              router.push(category ? `/knowledge-base/categories/${category.slug}` : "/knowledge-base?tab=categories");
            }}
          >
            {isEditing ? "Update" : "Add Category"}
          </Button>
          </>
        }
      />

      <section
        className="rounded-lg border border-[#eaecf0] bg-[#ffffff] p-5 text-[#101828]"
        style={{ backgroundColor: "#ffffff" }}
      >
        <div className="max-w-[760px]">
          <h2 className="text-[18px] font-semibold text-brand-secondary">Category Information</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Use a clear name and a distinct color so the category is easy to scan.
          </p>

          <div className="mt-6 grid gap-5">
            <label className="grid gap-2">
              <span className="text-[14px] font-semibold text-[#344054]">
                Category Name<span className="text-error-primary">*</span>
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Baggage Rules"
                className="h-10 rounded-lg bg-[#ffffff] px-3 text-[14px] font-medium text-[#101828] outline-none shadow-xs ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-[#84adff]"
                style={{ backgroundColor: "#ffffff", color: "#101828" }}
              />
            </label>

            <label className="grid gap-2">
              <span className="text-[14px] font-semibold text-[#344054]">Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain what documents belong in this category."
                className="min-h-[112px] resize-none rounded-lg bg-[#ffffff] px-3 py-2 text-[14px] font-medium text-[#101828] outline-none shadow-xs ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-[#84adff]"
                style={{ backgroundColor: "#ffffff", color: "#101828" }}
              />
            </label>

            <fieldset className="grid gap-3">
              <legend className="text-[14px] font-semibold text-[#344054]">
                Color Label<span className="text-error-primary">*</span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {CATEGORY_COLORS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-label={`Use ${option} as the category color`}
                    aria-pressed={color === option}
                    onClick={() => setColor(option)}
                    className="grid size-9 place-items-center rounded-lg bg-[#ffffff] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84adff]"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    <span className="size-5 rounded-md" style={{ backgroundColor: option }} />
                    {color === option && <span className="sr-only">Selected</span>}
                  </button>
                ))}
              </div>
              <div
                className="flex h-10 max-w-[280px] items-center gap-3 rounded-lg bg-[#ffffff] px-3 ring-1 ring-[#d0d5dd] ring-inset"
                style={{ backgroundColor: "#ffffff" }}
              >
                <span className="size-5 rounded-md" style={{ backgroundColor: color }} aria-hidden="true" />
                <input
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  aria-label="Category color hex value"
                  className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#344054] outline-none"
                />
              </div>
            </fieldset>
          </div>
        </div>
      </section>
    </div>
  );
}
