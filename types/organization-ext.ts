import type { UserRole } from "./index"

export type CurrencyCode = "SGD" | "USD" | "EUR" | "GBP" | "AED" | "INR" | "AUD" | "MYR" | "JPY"
export type UnitSystem = "metric" | "imperial"
export type DateFormatKey = "dd MMM yyyy" | "dd/MM/yyyy" | "MM/dd/yyyy" | "yyyy-MM-dd"
export type NotificationType = "task" | "payment" | "approval" | "alert" | "info"
export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve"

export interface LegalEntity {
  id: string
  name: string
  country: string
  currency: CurrencyCode
  taxId: string
  fiscalYearStart: number
  registrationNo: string
  status: "active" | "dormant"
}

export interface ApprovalRule {
  id: string
  name: string
  /** Module the rule applies to. */
  scope: "expense" | "purchase-order" | "change-order" | "leave" | "contract"
  minAmount: number
  maxAmount: number | null
  approverRole: UserRole
  /** Extra approver for large amounts. */
  secondApproverRole?: UserRole
  active: boolean
}

export interface AuditEntry {
  id: string
  at: string
  actor: string
  role: string
  action: string
  entity: string
  detail: string
}

export interface Integration {
  id: string
  name: string
  category: "Accounting" | "Email" | "Calendar" | "Storage" | "Messaging"
  description: string
  connected: boolean
  connectedAt?: string
  account?: string
}

export interface ReportFilters {
  from?: string
  to?: string
  site?: string
  project?: string
}

export interface SavedReport {
  id: string
  name: string
  reportType: string
  filters: ReportFilters
  createdAt: string
}

export interface ScheduledReport {
  id: string
  name: string
  reportType: string
  frequency: "daily" | "weekly" | "monthly"
  recipients: string
  format: "pdf" | "csv"
  active: boolean
  lastRun?: string
}

export interface DerivedAlert {
  id: string
  title: string
  message: string
  type: NotificationType
  severity: "high" | "medium" | "low"
  createdAt: string
  url?: string
}
