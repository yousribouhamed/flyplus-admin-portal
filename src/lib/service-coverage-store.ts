import { SERVICE_COVERAGE, type ServiceCoverage } from "@/data";

const STORAGE_KEY = "flyplus-service-coverage";

export function readServiceCoverage(): ServiceCoverage[] {
  if (typeof window === "undefined") return SERVICE_COVERAGE;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return SERVICE_COVERAGE;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : SERVICE_COVERAGE;
  } catch {
    return SERVICE_COVERAGE;
  }
}

export function writeServiceCoverage(coverage: ServiceCoverage[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(coverage));
}

export function deleteServiceCoverage(id: string) {
  writeServiceCoverage(readServiceCoverage().filter((entry) => entry.id !== id));
}
