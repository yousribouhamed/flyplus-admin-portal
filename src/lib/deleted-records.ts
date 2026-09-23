/**
 * Remembers which seeded records have been deleted, so a listing reflects it.
 *
 * Three entities — incidents, airports, service coverage — already own a
 * localStorage list, and their detail routes resolve from it, so they delete
 * for real. The rest are still read straight from the seed data in `@/data`,
 * and several of their detail routes address a record by its *position* in that
 * array (`/desks/3`). Splicing the array would silently repoint every link
 * after the hole, so deletion is recorded as a tombstone instead: the array
 * keeps its shape and the listing filters.
 *
 * Swapping this for real deletes is a one-line change per listing once the
 * entities are backed by an API.
 */

const STORAGE_KEY = "flyplus.deleted-records";

export type DeletableEntity =
  | "role"
  | "user"
  | "desk"
  | "agent"
  | "vehicle"
  | "agency"
  | "article"
  | "policy"
  | "contact"
  | "document"
  | "category";

type Tombstones = Record<string, string[]>;

function readAll(): Tombstones {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as Tombstones) : {};
  } catch {
    return {};
  }
}

export function markDeleted(entity: DeletableEntity, id: string | number) {
  if (typeof window === "undefined") return;
  const all = readAll();
  const existing = all[entity] ?? [];
  const key = String(id);
  if (!existing.includes(key)) all[entity] = [...existing, key];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

/**
 * The set of deleted ids for one entity.
 *
 * Returns an empty set during SSR so the server renders the full list and the
 * client's first paint matches; filter inside an effect, not during render.
 */
export function deletedIds(entity: DeletableEntity): Set<string> {
  return new Set(readAll()[entity] ?? []);
}

/** Convenience for listings: drop the tombstoned rows. */
export function withoutDeleted<T>(
  entity: DeletableEntity,
  records: T[],
  idOf: (record: T, index: number) => string | number,
): T[] {
  const gone = deletedIds(entity);
  return records.filter((record, index) => !gone.has(String(idOf(record, index))));
}
