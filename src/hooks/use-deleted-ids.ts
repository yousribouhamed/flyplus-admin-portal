"use client";

import { useEffect, useState } from "react";
import { deletedIds, type DeletableEntity } from "@/lib/deleted-records";

/**
 * The deleted ids for an entity, safe to use while rendering a listing.
 *
 * Starts empty so the server and the client's first paint agree, then fills in
 * after mount — the same shape as the other localStorage-backed reads here.
 */
export function useDeletedIds(entity: DeletableEntity): Set<string> {
  const [ids, setIds] = useState<Set<string>>(() => new Set());
  useEffect(() => setIds(deletedIds(entity)), [entity]);
  return ids;
}
