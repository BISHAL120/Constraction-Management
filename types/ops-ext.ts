// Extra entities and extended views for the ops modules (materials, budget, vendors, documents, tasks).
import type { BillingRecord, Expense } from "./budget"
import type { Document } from "./documents"
import type { Snag } from "./tasks"

/* ---- extended views over existing store slices (extra fields persist in the same records) ---- */

export type ExpenseX = Expense & {
  /** Approval workflow. Missing = approved. */
  status?: "pending" | "approved" | "rejected"
  submittedBy?: string
  decidedBy?: string
  decisionNote?: string
}

export type BillingX = BillingRecord & {
  kind?: "invoice" | "progress-claim"
  retentionPct?: number
  claimNo?: number
  contractValue?: number
  workDonePct?: number
  previouslyCertified?: number
}

export type SnagX = Snag & {
  location?: string
  deadline?: string
  photos?: string[]
  reinspection?: "none" | "requested" | "passed" | "failed"
  closeNote?: string
  history?: { at: string; by: string; text: string }[]
}

export type DocumentX = Document & {
  tags?: string[]
  expiryDate?: string
  approval?: "none" | "pending" | "approved" | "rejected" | "signed"
  approvalNote?: string
  vendorName?: string
  folderId?: string
}

/* ---- new entities ---- */

export type MovementType = "in" | "out" | "transfer" | "wastage" | "adjustment"

export interface StockMovement {
  id: string
  materialId: string
  materialName: string
  type: MovementType
  /** Signed quantity applied to the stock level (negative for out/wastage). */
  quantity: number
  date: string
  siteName: string
  toSite?: string
  reference?: string
  note?: string
  by: string
}

export type RequisitionStatus = "pending" | "approved" | "rejected" | "ordered" | "received"

export interface Requisition {
  id: string
  materialId?: string
  materialName: string
  unit: string
  quantity: number
  estimatedUnitPrice: number
  siteName: string
  requestedBy: string
  requestDate: string
  neededBy: string
  status: RequisitionStatus
  decidedBy?: string
  decisionNote?: string
  poId?: string
}

export interface RfqQuote {
  vendorName: string
  unitPrice: number
  leadDays: number
  validUntil: string
  note?: string
}

export interface Rfq {
  id: string
  materialName: string
  unit: string
  quantity: number
  siteName: string
  issuedDate: string
  closingDate: string
  status: "open" | "awarded" | "cancelled"
  invited: string[]
  quotes: RfqQuote[]
  awardedTo?: string
  poId?: string
}

export interface BudgetLine {
  id: string
  siteName: string
  costCode: string
  category: string
  description: string
  budget: number
}

export interface InvoicePayment {
  id: string
  invoiceId: string
  amount: number
  date: string
  method: "bank-transfer" | "cheque" | "cash" | "giro"
  reference?: string
}

export interface VendorProfile {
  /** Same as the vendor id. */
  id: string
  quality: number
  price: number
  delivery: number
  safety: number
  blacklisted: boolean
  blacklistReason?: string
  licenceNo?: string
  licenceExpiry?: string
  insuranceExpiry?: string
  prequal: { licence: boolean; insurance: boolean; safety: boolean; references: boolean; financials: boolean }
}

export type ContractStage = "draft" | "signed" | "active" | "closed"

export interface PaymentMilestone {
  id: string
  label: string
  dueDate: string
  amount: number
  paid: boolean
}

export interface ContractLifecycle {
  /** Same as the contract id. */
  id: string
  stage: ContractStage
  retentionPct: number
  signedDate?: string
  schedule: PaymentMilestone[]
}

export interface TenderBid {
  vendorName: string
  amount: number
  durationDays: number
  technicalScore: number
  note?: string
}

export interface Tender {
  id: string
  title: string
  scope: string
  siteName: string
  closingDate: string
  status: "open" | "closed" | "awarded" | "cancelled"
  invited: string[]
  bids: TenderBid[]
  awardedTo?: string
  contractId?: string
}

export interface DocumentVersion {
  id: string
  documentId: string
  version: number
  fileName: string
  size: string
  uploadedBy: string
  uploadedDate: string
  note?: string
  status: "current" | "superseded"
}

export interface ApprovalEvent {
  id: string
  approvalId: string
  action: "requested" | "approved" | "rejected" | "commented"
  by: string
  at: string
  comment?: string
}
