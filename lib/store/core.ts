import {
  allocationSeed,
  archivedSeed,
  attendanceSeed,
  changeOrderSeed,
  commentSeed,
  diarySeed,
  incidentSeed,
  leaveSeed,
  photoSeed,
  rfiSeed,
  riskSeed,
  taskMetaSeed,
} from "@/constants/core-ext"
import { createEntityStore } from "./create-entity-store"

// Slices owned by the core module (sites, projects, map, team, workers).
export const useSiteDiary = createEntityStore("site-diary", "DIA", diarySeed)
export const useSitePhotos = createEntityStore("site-photos", "PH", photoSeed)
export const useIncidents = createEntityStore("incidents", "INC", incidentSeed)
export const useChangeOrders = createEntityStore("change-orders", "CO", changeOrderSeed)
export const useRfis = createEntityStore("rfis", "RFI", rfiSeed)
export const useRisks = createEntityStore("risks", "RSK", riskSeed)
export const useTaskComments = createEntityStore("task-comments", "CMT", commentSeed)
export const useTaskMeta = createEntityStore("task-meta", "TM", taskMetaSeed)
export const useArchived = createEntityStore("archived", "ARC", archivedSeed)
export const useAttendance = createEntityStore("attendance", "ATT", attendanceSeed)
export const useLeaves = createEntityStore("leaves", "LV", leaveSeed)
export const useAllocations = createEntityStore("allocations", "ALC", allocationSeed)

const coreStores = [
  useSiteDiary, useSitePhotos, useIncidents, useChangeOrders, useRfis, useRisks, useTaskComments, useTaskMeta,
  useArchived, useAttendance, useLeaves, useAllocations,
]

/**
 * These slices are created when a core page chunk first loads, which can be after StoreHydrator
 * already ran. Pages call this on mount so persisted data is restored (it is idempotent).
 */
export function rehydrateCoreStores() {
  coreStores.forEach((s) => void s.persist.rehydrate())
}
