import { MapPin } from "lucide-react";
import {
  UseCurrentLocationButton,
  formatCoordinates,
  type Coordinates,
} from "@/components/use-current-location-button";

export function LocationMapPreview({
  addressParts,
  emptyLabel = "Your delivery location will appear here",
  coordinates,
  onUseCurrentLocation,
}: {
  addressParts: string[];
  emptyLabel?: string;
  /** When set, the pin is treated as dropped on these coordinates. */
  coordinates?: Coordinates | null;
  /** When provided, renders a "Use Current Location" control over the map. */
  onUseCurrentLocation?: (coordinates: Coordinates) => void;
}) {
  const location = addressParts.map((part) => part.trim()).filter(Boolean).join(", ");

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-muted">
      <div
        className="relative min-h-[190px] overflow-hidden"
        role="img"
        aria-label={location ? `Map preview for ${location}` : "Delivery location map preview"}
      >
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 800 360"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="800" height="360" fill="var(--muted)" />
          <g fill="var(--background)" stroke="var(--border)" strokeWidth="2">
            <rect x="26" y="24" width="170" height="82" rx="7" />
            <rect x="26" y="132" width="170" height="96" rx="7" />
            <rect x="26" y="254" width="170" height="82" rx="7" />
            <rect x="250" y="18" width="142" height="104" rx="7" />
            <rect x="250" y="250" width="142" height="92" rx="7" />
            <rect x="452" y="20" width="142" height="82" rx="7" />
            <rect x="632" y="20" width="142" height="82" rx="7" />
            <rect x="632" y="248" width="142" height="92" rx="7" />
          </g>
          <path d="M438 118c58-34 136-14 146 40s-35 100-100 94-112-40-100-84 18-30 54-50Z" fill="var(--success)" opacity="0.14" />
          <g stroke="var(--border)" strokeWidth="28" fill="none" strokeLinecap="round">
            <path d="M-20 118 H820" />
            <path d="M216 -20 V390" />
            <path d="M610 -20 V390" />
            <path d="M-20 286 L820 214" />
          </g>
          <g stroke="var(--background)" strokeWidth="20" fill="none" strokeLinecap="round">
            <path d="M-20 118 H820" />
            <path d="M216 -20 V390" />
            <path d="M610 -20 V390" />
            <path d="M-20 286 L820 214" />
          </g>
          <g stroke="var(--muted-foreground)" strokeWidth="2" strokeDasharray="8 9" opacity="0.36">
            <path d="M-20 118 H820" />
            <path d="M216 -20 V390" />
            <path d="M610 -20 V390" />
            <path d="M-20 286 L820 214" />
          </g>
        </svg>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
          <span className="grid size-10 place-items-center rounded-full bg-brand text-white shadow-[0_2px_6px_rgba(16,24,40,0.2)] ring-4 ring-background/90">
            <MapPin className="size-5" aria-hidden="true" />
          </span>
          <span className="mx-auto block size-2 -translate-y-1 rotate-45 bg-brand" />
        </div>

        {onUseCurrentLocation && (
          <UseCurrentLocationButton onLocate={onUseCurrentLocation} className="absolute right-3 top-3" />
        )}
      </div>
      <figcaption className="grid gap-0.5 border-t border-border bg-background px-3.5 py-3">
        <span className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="min-w-0 truncate text-[13px] font-medium text-foreground">
            {location || emptyLabel}
          </span>
        </span>
        {coordinates && (
          <span className="pl-6 text-[12px] font-medium text-muted-foreground">
            Pinned at {formatCoordinates(coordinates)}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
