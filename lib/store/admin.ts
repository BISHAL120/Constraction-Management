"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import {
  approvalRulesSeed,
  integrationsSeed,
  legalEntitiesSeed,
  savedReportsSeed,
  scheduledReportsSeed,
} from "@/constants/organization-ext"
import type {
  ApprovalRule,
  Integration,
  LegalEntity,
  SavedReport,
  ScheduledReport,
} from "@/types/organization-ext"
import { autoHydrate } from "./auto-hydrate"
import { createEntityStore } from "./create-entity-store"

export const useLegalEntities = autoHydrate(
  createEntityStore<LegalEntity>("legal-entities", "ENT", legalEntitiesSeed),
)
export const useApprovalRules = autoHydrate(
  createEntityStore<ApprovalRule>("approval-rules", "APR-R", approvalRulesSeed),
)
export const useIntegrations = autoHydrate(
  createEntityStore<Integration>("integrations", "INT", integrationsSeed),
)
export const useSavedReports = autoHydrate(
  createEntityStore<SavedReport>("saved-reports", "SVR", savedReportsSeed),
)
export const useScheduledReports = autoHydrate(
  createEntityStore<ScheduledReport>("scheduled-reports", "SCH", scheduledReportsSeed),
)

interface AlertState {
  /** Ids of read derived alerts. */
  read: string[]
  /** Ids of dismissed derived alerts. */
  dismissed: string[]
  markRead: (ids: string[]) => void
  markUnread: (id: string) => void
  dismiss: (id: string) => void
  restore: (id: string) => void
  reset: () => void
}

const alertStore = create<AlertState>()(
  persist(
    (set) => ({
      read: [],
      dismissed: [],
      markRead: (ids) => set((s) => ({ read: Array.from(new Set([...s.read, ...ids])) })),
      markUnread: (id) => set((s) => ({ read: s.read.filter((r) => r !== id) })),
      dismiss: (id) => set((s) => ({ dismissed: Array.from(new Set([...s.dismissed, id])) })),
      restore: (id) => set((s) => ({ dismissed: s.dismissed.filter((d) => d !== id) })),
      reset: () => set({ read: [], dismissed: [] }),
    }),
    {
      name: "cm:alert-state",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ read: s.read, dismissed: s.dismissed }),
    },
  ),
)

/** Read / dismissed state of generated alerts (persisted under "cm:alert-state"). */
export const useAlertState = autoHydrate(alertStore)
