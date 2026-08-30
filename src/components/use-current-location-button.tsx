"use client";

import { useState } from "react";
import { Loader2, LocateFixed } from "lucide-react";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Formats coordinates the way the location fields across the portal expect. */
export function formatCoordinate(value: number) {
  return value.toFixed(6);
}

export function formatCoordinates({ latitude, longitude }: Coordinates) {
  return `${formatCoordinate(latitude)}, ${formatCoordinate(longitude)}`;
}

function messageForError(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) {
    return "Location permission denied. Enable it in your browser to use this.";
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return "Your location is unavailable right now. Enter it manually.";
  }
  if (error.code === error.TIMEOUT) {
    return "Locating timed out. Try again or enter the location manually.";
  }
  return "Couldn't get your location. Enter it manually.";
}

/**
 * Requests the browser's current position and hands the coordinates back.
 * Shared by every screen that asks an admin or a customer to pin a location.
 */
export function UseCurrentLocationButton({
  onLocate,
  className = "",
}: {
  onLocate: (coordinates: Coordinates) => void;
  className?: string;
}) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = () => {
    setError(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("This browser doesn't support location sharing.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onLocate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (positionError) => {
        setLocating(false);
        setError(messageForError(positionError));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  return (
    <div className={`grid justify-items-start gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {locating ? (
          <Loader2 className="size-4 animate-spin text-[#667085]" aria-hidden="true" />
        ) : (
          <LocateFixed className="size-4 text-brand" aria-hidden="true" />
        )}
        {locating ? "Locating…" : "Use Current Location"}
      </button>
      {error && (
        <p role="status" className="max-w-[260px] text-[12px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}
