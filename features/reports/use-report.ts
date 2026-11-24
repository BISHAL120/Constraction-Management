"use client"

import { useMemo } from "react"
import type { ReportFilters } from "@/types/organization-ext"
import { convertCurrency } from "@/lib/format"
import {
  useBilling,
  useBookings,
  useBudgetAllocations,
  useExpenses,
  useInstallmentPlans,
  useLeases,
  useMaterials,
  usePayroll,
  useProjects,
  useProperties,
  useRentPayments,
  useSites,
  useTenants,
  useVendorContracts,
  useVendorPayments,
  useVendors,
  useWorkers,
} from "@/lib/store"
import { useSettings } from "@/lib/store/settings"
import { BUILDERS, type ReportResult, type Sources } from "./builders"

/** All store data a report can read, plus the site/project lists for filters. */
export function useReportSources(): Sources {
  const sites = useSites((s) => s.items)
  const projects = useProjects((s) => s.items)
  const expenses = useExpenses((s) => s.items)
  const billing = useBilling((s) => s.items)
  const allocations = useBudgetAllocations((s) => s.items)
  const vendorPayments = useVendorPayments((s) => s.items)
  const contracts = useVendorContracts((s) => s.items)
  const vendors = useVendors((s) => s.items)
  const bookings = useBookings((s) => s.items)
  const installments = useInstallmentPlans((s) => s.items)
  const properties = useProperties((s) => s.items)
  const tenants = useTenants((s) => s.items)
  const leases = useLeases((s) => s.items)
  const rentPayments = useRentPayments((s) => s.items)
  const payroll = usePayroll((s) => s.items)
  const workers = useWorkers((s) => s.items)
  const materials = useMaterials((s) => s.items)
  return useMemo(
    () => ({
      sites, projects, expenses, billing, allocations, vendorPayments, contracts, vendors,
      bookings, installments, properties, tenants, leases, rentPayments, payroll, workers, materials,
    }),
    [sites, projects, expenses, billing, allocations, vendorPayments, contracts, vendors, bookings, installments, properties, tenants, leases, rentPayments, payroll, workers, materials],
  )
}

/** Builds a report from live store data for the given filters. Amounts come back in the base currency. */
export function useReportData(slug: string, filters: ReportFilters): ReportResult | null {
  const sources = useReportSources()
  const base = useSettings((s) => s.baseCurrency)
  const rates = useSettings((s) => s.fxRates)
  return useMemo(() => {
    const build = BUILDERS[slug]
    if (!build) return null
    return build(sources, {
      filters,
      fx: (n) => convertCurrency(n, "SGD", base, rates),
      today: new Date().toISOString().slice(0, 10),
    })
  }, [slug, sources, filters, base, rates])
}
