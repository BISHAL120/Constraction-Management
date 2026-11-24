import {
  activitySeed, agentsSeed, applicationSeed, bookingExtSeed, clientMetaSeed, depositSeed,
  leadsSeed, maintenanceSeed, opportunitySeed, priceHistorySeed, templateSeed, unitExtSeed,
} from "@/constants/commercial-ext"
import type { Checklist } from "@/types/commercial-ext"
import { createEntityStore } from "./create-entity-store"

export const useLeads = createEntityStore("leads", "LD", leadsSeed)
export const useAgents = createEntityStore("agents", "AG", agentsSeed)
export const useBookingExt = createEntityStore("booking-ext", "BX", bookingExtSeed)
export const useUnitExt = createEntityStore("unit-ext", "UX", unitExtSeed)
export const usePriceHistory = createEntityStore("price-history", "PH", priceHistorySeed)
export const useMaintenanceRequests = createEntityStore("maintenance-requests", "MR", maintenanceSeed)
export const useClientMeta = createEntityStore("client-meta", "CM", clientMetaSeed)
export const useClientActivities = createEntityStore("client-activities", "ACT", activitySeed)
export const useOpportunities = createEntityStore("opportunities", "OPP", opportunitySeed)
export const useCommTemplates = createEntityStore("comm-templates", "TPL", templateSeed)
export const useRentalApplications = createEntityStore("rental-applications", "APP", applicationSeed)
export const useDeposits = createEntityStore("deposits", "DEP", depositSeed)
export const useChecklists = createEntityStore<Checklist>("checklists", "CHK", [])
