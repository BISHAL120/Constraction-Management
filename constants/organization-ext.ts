import { UserRole } from "@/types"
import type {
  ApprovalRule,
  AuditEntry,
  CurrencyCode,
  DateFormatKey,
  Integration,
  LegalEntity,
  NotificationType,
  SavedReport,
  ScheduledReport,
} from "@/types/organization-ext"

export const CURRENCIES: { code: CurrencyCode; name: string }[] = [
  { code: "SGD", name: "Singapore Dollar" },
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "AED", name: "UAE Dirham" },
  { code: "INR", name: "Indian Rupee" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "JPY", name: "Japanese Yen" },
]

/** Mock FX table: units of each currency per 1 SGD. Editable in Settings. */
export const DEFAULT_FX_PER_SGD: Record<CurrencyCode, number> = {
  SGD: 1,
  USD: 0.74,
  EUR: 0.68,
  GBP: 0.58,
  AED: 2.72,
  INR: 61.8,
  AUD: 1.13,
  MYR: 3.3,
  JPY: 112,
}

export const TIMEZONES = [
  "Asia/Singapore",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
]

export const DATE_FORMATS: { value: DateFormatKey; example: string }[] = [
  { value: "dd MMM yyyy", example: "31 Mar 2025" },
  { value: "dd/MM/yyyy", example: "31/03/2025" },
  { value: "MM/dd/yyyy", example: "03/31/2025" },
  { value: "yyyy-MM-dd", example: "2025-03-31" },
]

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export const NOTIFICATION_TYPES: { value: NotificationType; label: string; description: string }[] = [
  { value: "task", label: "Tasks", description: "Assignments and overdue tasks" },
  { value: "payment", label: "Payments", description: "Invoices, rent and payables" },
  { value: "approval", label: "Approvals", description: "Requests waiting on you" },
  { value: "alert", label: "Alerts", description: "Low stock, expiring contracts and certifications" },
  { value: "info", label: "Updates", description: "Milestones and general news" },
]

export const ACCENTS = [
  { value: "blue", label: "Blue" },
  { value: "teal", label: "Teal" },
  { value: "emerald", label: "Emerald" },
  { value: "purple", label: "Purple" },
  { value: "pink", label: "Pink" },
  { value: "orange", label: "Orange" },
] as const

export const ROLE_LIST: UserRole[] = [
  UserRole.Owner,
  UserRole.Admin,
  UserRole.SiteManager,
  UserRole.TeamLead,
  UserRole.Worker,
  UserRole.Accountant,
  UserRole.Client,
]

export const legalEntitiesSeed: LegalEntity[] = [
  { id: "ENT-001", name: "ConstruManage Solutions Pte Ltd", country: "Singapore", currency: "SGD", taxId: "GST M2-0012345-6", fiscalYearStart: 1, registrationNo: "201812345A", status: "active" },
  { id: "ENT-002", name: "ConstruManage Middle East FZ-LLC", country: "United Arab Emirates", currency: "AED", taxId: "TRN 100234567800003", fiscalYearStart: 1, registrationNo: "DMCC-884521", status: "active" },
  { id: "ENT-003", name: "ConstruManage India Pvt Ltd", country: "India", currency: "INR", taxId: "GSTIN 27AABCC1234D1Z5", fiscalYearStart: 4, registrationNo: "U45200MH2021PTC123456", status: "active" },
]

export const approvalRulesSeed: ApprovalRule[] = [
  { id: "APR-R-001", name: "Small expenses", scope: "expense", minAmount: 0, maxAmount: 5000, approverRole: UserRole.SiteManager, active: true },
  { id: "APR-R-002", name: "Mid-size expenses", scope: "expense", minAmount: 5000, maxAmount: 50000, approverRole: UserRole.Accountant, active: true },
  { id: "APR-R-003", name: "Large expenses", scope: "expense", minAmount: 50000, maxAmount: null, approverRole: UserRole.Admin, secondApproverRole: UserRole.Owner, active: true },
  { id: "APR-R-004", name: "Purchase orders", scope: "purchase-order", minAmount: 10000, maxAmount: null, approverRole: UserRole.Accountant, active: true },
  { id: "APR-R-005", name: "Change orders", scope: "change-order", minAmount: 0, maxAmount: null, approverRole: UserRole.Admin, active: true },
  { id: "APR-R-006", name: "Vendor contracts", scope: "contract", minAmount: 100000, maxAmount: null, approverRole: UserRole.Owner, active: false },
]

export const auditSeed: AuditEntry[] = [
  { id: "AUD-001", at: "2025-03-31T09:12:00", actor: "Alex Developer", role: "Owner", action: "update", entity: "Project", detail: "Changed status of Punggol Northshore Structure to In Progress" },
  { id: "AUD-002", at: "2025-03-31T08:40:00", actor: "Chen Li Hua", role: "Accountant", action: "approve", entity: "Expense", detail: "Approved EXP-003 Steel reinforcement - 15 tonnes" },
  { id: "AUD-003", at: "2025-03-30T16:05:00", actor: "Priya Sharma", role: "Admin", action: "create", entity: "User", detail: "Invited Goh Kok Seng as Team Lead" },
  { id: "AUD-004", at: "2025-03-30T11:22:00", actor: "Tan Wei Ming", role: "Site Manager", action: "create", entity: "Snag", detail: "Logged a major snag at Tampines GreenTerrace" },
  { id: "AUD-005", at: "2025-03-29T14:50:00", actor: "Alex Developer", role: "Owner", action: "export", entity: "Report", detail: "Exported Budget vs actual as CSV" },
]

export const integrationsSeed: Integration[] = [
  { id: "INT-001", name: "Xero", category: "Accounting", description: "Sync invoices, bills and payments with your Xero ledger.", connected: false },
  { id: "INT-002", name: "QuickBooks Online", category: "Accounting", description: "Push expenses and receivables to QuickBooks.", connected: true, connectedAt: "2025-02-10T10:00:00", account: "finance@construmange.sg" },
  { id: "INT-003", name: "Gmail", category: "Email", description: "Send invoices and notifications from your own mailbox.", connected: true, connectedAt: "2025-01-21T09:30:00", account: "contact@construmange.sg" },
  { id: "INT-004", name: "Outlook", category: "Email", description: "Use Microsoft 365 mail for outbound messages.", connected: false },
  { id: "INT-005", name: "Google Calendar", category: "Calendar", description: "Show inspections and milestones on your team calendars.", connected: false },
  { id: "INT-006", name: "Microsoft Teams", category: "Messaging", description: "Post site alerts and approvals into a Teams channel.", connected: false },
  { id: "INT-007", name: "Google Drive", category: "Storage", description: "Mirror project documents to a shared drive folder.", connected: false },
  { id: "INT-008", name: "Dropbox", category: "Storage", description: "Back up drawings and contracts to Dropbox.", connected: false },
]

export const savedReportsSeed: SavedReport[] = [
  { id: "SVR-001", name: "Q1 budget review", reportType: "budget-vs-actual", filters: { from: "2025-01-01", to: "2025-03-31" }, createdAt: "2025-03-28T10:00:00" },
]

export const scheduledReportsSeed: ScheduledReport[] = [
  { id: "SCH-001", name: "Monday project digest", reportType: "project-status", frequency: "weekly", recipients: "alex@construmange.sg", format: "pdf", active: true, lastRun: "2025-03-31T07:00:00" },
  { id: "SCH-002", name: "Month-end ageing", reportType: "ageing", frequency: "monthly", recipients: "lihua@construmange.sg", format: "csv", active: false },
]
