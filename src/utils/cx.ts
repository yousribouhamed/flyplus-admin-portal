import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display-xs", "display-sm", "display-md", "display-lg", "display-xl", "display-2xl"],
    },
  },
});

/**
 * Wrapper around tailwind-merge for merging class names in style objects.
 */
export const cx = twMerge;

/**
 * No-op that lets Tailwind IntelliSense sort classes inside style objects.
 */
export function sortCx<T extends Record<string, unknown>>(classes: T): T {
  return classes;
}
