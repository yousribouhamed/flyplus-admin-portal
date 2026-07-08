import Link from "next/link";
import type { Crumb } from "@/config/navigation";
import { ChevronRight, Grid } from "@/icons";

/**
 * Untitled UI-style breadcrumbs: a leading home icon followed by
 * chevron-separated links, with the final crumb shown as current page.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isFirst = index === 0;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight width={16} height={16} className="text-[#d0d5dd]" />
              )}

              {isLast || !item.href ? (
                <span
                  className={`flex items-center gap-1.5 whitespace-nowrap text-[14px] ${
                    isLast ? "font-semibold text-[#344054]" : "font-medium text-[#667085]"
                  }`}
                  aria-current={isLast ? "page" : undefined}
                >
                  {isFirst && <Grid width={16} height={16} className="text-[#667085]" />}
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-0.5 text-[14px] font-medium text-[#667085] transition duration-100 ease-linear hover:text-[#344054]"
                >
                  {isFirst && <Grid width={16} height={16} className="text-[#667085]" />}
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
