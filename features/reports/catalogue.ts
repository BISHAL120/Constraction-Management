import {
  RiBarChartBoxLine,
  RiBuilding4Line,
  RiCalendarScheduleLine,
  RiExchangeFundsLine,
  RiGroupLine,
  RiHandCoinLine,
  RiLineChartLine,
  RiStore2Line,
  RiStackLine,
  type RemixiconComponentType,
} from "@remixicon/react"

export type ReportCategory = "Projects" | "Finance" | "Commercial" | "Operations"

export interface ReportMeta {
  slug: string
  name: string
  description: string
  category: ReportCategory
  icon: RemixiconComponentType
  /** Which filters change the numbers. */
  filters: ("date" | "site" | "project")[]
}

export const REPORT_CATALOGUE: ReportMeta[] = [
  { slug: "project-status", name: "Project status", description: "Progress, budget burn and schedule for every project.", category: "Projects", icon: RiBarChartBoxLine, filters: ["date", "site", "project"] },
  { slug: "budget-vs-actual", name: "Budget vs actual", description: "Allocated budget against spend per site, with period expenses.", category: "Finance", icon: RiExchangeFundsLine, filters: ["date", "site"] },
  { slug: "cash-flow", name: "Cash flow", description: "Money in and out by month: billing, rent, instalments, expenses and payroll.", category: "Finance", icon: RiLineChartLine, filters: ["date", "site"] },
  { slug: "ageing", name: "Payables and receivables ageing", description: "Outstanding invoices, rent and vendor bills by days overdue.", category: "Finance", icon: RiCalendarScheduleLine, filters: ["date"] },
  { slug: "sales-performance", name: "Sales performance", description: "Bookings, down payments and instalment collection.", category: "Commercial", icon: RiHandCoinLine, filters: ["date", "site"] },
  { slug: "occupancy", name: "Occupancy and rent roll", description: "Unit status mix, active leases and rent collection.", category: "Commercial", icon: RiBuilding4Line, filters: ["site"] },
  { slug: "workforce", name: "Worker attendance and payroll", description: "Attendance rate, days worked and payroll by worker.", category: "Operations", icon: RiGroupLine, filters: ["date", "site", "project"] },
  { slug: "inventory", name: "Inventory valuation", description: "Stock value by category and low-stock items.", category: "Operations", icon: RiStackLine, filters: ["site"] },
  { slug: "vendor-performance", name: "Vendor performance", description: "Ratings, contract value, payments and on-time record.", category: "Operations", icon: RiStore2Line, filters: ["site"] },
]

export const findReport = (slug: string) => REPORT_CATALOGUE.find((r) => r.slug === slug)
