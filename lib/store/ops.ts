import { billingData, budgetAllocations, expensesData } from "@/constants/budget"
import { vendorContractsData, vendorsData } from "@/constants/vendors"
import { materialsData } from "@/constants/materials"
import { documentsData } from "@/constants/documents"
import { approvalsData } from "@/constants/tasks"
import { PaymentStatus } from "@/types"
import type {
  ApprovalEvent,
  BillingX,
  BudgetLine,
  ContractLifecycle,
  DocumentVersion,
  DocumentX,
  ExpenseX,
  InvoicePayment,
  Requisition,
  Rfq,
  SnagX,
  StockMovement,
  Tender,
  VendorProfile,
} from "@/types/ops-ext"
import type { StoreApi, UseBoundStore } from "zustand"
import { createEntityStore } from "./create-entity-store"
import type { EntityState } from "./create-entity-store"
import { useBilling, useDocuments, useExpenses, useSnags } from "./index"

const iso = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return iso(d)
}

/* ---- typed views over existing slices (same data, extra optional fields) ---- */
export const useExpensesX = useExpenses as unknown as UseBoundStore<StoreApi<EntityState<ExpenseX>>>
export const useBillingX = useBilling as unknown as UseBoundStore<StoreApi<EntityState<BillingX>>>
export const useSnagsX = useSnags as unknown as UseBoundStore<StoreApi<EntityState<SnagX>>>
export const useDocumentsX = useDocuments as unknown as UseBoundStore<StoreApi<EntityState<DocumentX>>>

/** Expenses that ship with the demo are already inside each allocation's baseline `spent`. */
export const SEED_EXPENSE_IDS = new Set(expensesData.map((e) => e.id))

/* ---- materials ---- */
const movementSeed: StockMovement[] = materialsData.slice(0, 8).flatMap((m, i) => [
  {
    id: `MOV-${String(i * 2 + 1).padStart(3, "0")}`,
    materialId: m.id,
    materialName: m.name,
    type: "in" as const,
    quantity: Math.round(m.stock * 0.6),
    date: m.lastRestocked,
    siteName: m.siteName,
    reference: "Goods received",
    by: "Store keeper",
  },
  {
    id: `MOV-${String(i * 2 + 2).padStart(3, "0")}`,
    materialId: m.id,
    materialName: m.name,
    type: "out" as const,
    quantity: -Math.round(m.stock * 0.15),
    date: m.lastRestocked,
    siteName: m.siteName,
    reference: "Issued to works",
    by: "Site supervisor",
  },
])
export const useStockMovements = createEntityStore<StockMovement>("stock-movements", "MOV", movementSeed)

const reqSeed: Requisition[] = [
  { id: "REQ-001", materialId: "MAT-001", materialName: "Portland Cement (Grade 52.5N)", unit: "Bags", quantity: 400, estimatedUnitPrice: 8.5, siteName: "Punggol Northshore BTO", requestedBy: "Tan Wei Ming", requestDate: addDays(-6), neededBy: addDays(8), status: "pending" },
  { id: "REQ-002", materialId: "MAT-004", materialName: "PVC Pipes (50mm dia)", unit: "Metres", quantity: 1500, estimatedUnitPrice: 4.5, siteName: "Jurong East Gateway", requestedBy: "Mohamed Ali", requestDate: addDays(-10), neededBy: addDays(5), status: "approved", decidedBy: "Site Manager" },
  { id: "REQ-003", materialName: "Waterproofing membrane", unit: "Rolls", quantity: 60, estimatedUnitPrice: 95, siteName: "Woodlands South Condo", requestedBy: "Goh Kok Seng", requestDate: addDays(-14), neededBy: addDays(2), status: "rejected", decidedBy: "Owner", decisionNote: "Use framework supplier quote first." },
]
export const useRequisitions = createEntityStore<Requisition>("requisitions", "REQ", reqSeed)

const rfqSeed: Rfq[] = [
  {
    id: "RFQ-001", materialName: "Steel Reinforcement Bars (16mm)", unit: "Tonnes", quantity: 40, siteName: "Woodlands South Condo",
    issuedDate: addDays(-5), closingDate: addDays(4), status: "open",
    invited: ["NatSteel Holdings Pte Ltd", "Hafary Holdings Limited", "Pan-United Concrete"],
    quotes: [
      { vendorName: "NatSteel Holdings Pte Ltd", unitPrice: 975, leadDays: 7, validUntil: addDays(20) },
      { vendorName: "Pan-United Concrete", unitPrice: 940, leadDays: 14, validUntil: addDays(15), note: "Min order 50t pricing" },
    ],
  },
  {
    id: "RFQ-002", materialName: "Porcelain Floor Tiles (600x600mm)", unit: "Boxes", quantity: 500, siteName: "Bukit Timah Luxury Villas",
    issuedDate: addDays(-20), closingDate: addDays(-10), status: "open",
    invited: ["Hafary Holdings Limited", "Cement Industries of Singapore"],
    quotes: [
      { vendorName: "Hafary Holdings Limited", unitPrice: 46, leadDays: 10, validUntil: addDays(30) },
      { vendorName: "Cement Industries of Singapore", unitPrice: 49, leadDays: 6, validUntil: addDays(30) },
    ],
  },
]
export const useRfqs = createEntityStore<Rfq>("rfqs", "RFQ", rfqSeed)

/* ---- budget ---- */
const splits: [string, string, string, number][] = [
  ["L-100", "Labour", "Site labour and supervision", 0.3],
  ["M-200", "Materials", "Construction materials", 0.35],
  ["E-300", "Equipment", "Plant and equipment hire", 0.1],
  ["S-400", "Subcontractor", "Subcontracted works", 0.15],
  ["U-500", "Utilities", "Utilities and site overheads", 0.05],
  ["C-900", "Contingency", "Contingency reserve", 0.05],
]
const lineSeed: BudgetLine[] = budgetAllocations.flatMap((a, ai) =>
  splits.map(([code, category, description, share], si) => ({
    id: `BL-${String(ai * splits.length + si + 1).padStart(3, "0")}`,
    siteName: a.siteName,
    costCode: code,
    category,
    description,
    budget: Math.round(a.budget * share),
  })),
)
export const useBudgetLines = createEntityStore<BudgetLine>("budget-lines", "BL", lineSeed)

const paySeed: InvoicePayment[] = billingData.flatMap((b, i) => {
  if (b.status === PaymentStatus.Paid)
    return [{ id: `IPAY-${String(i + 1).padStart(3, "0")}`, invoiceId: b.id, amount: b.amount, date: b.dueDate, method: "bank-transfer" as const, reference: `TT-${1000 + i}` }]
  if (b.status === PaymentStatus.Partial)
    return [{ id: `IPAY-${String(i + 1).padStart(3, "0")}`, invoiceId: b.id, amount: Math.round(b.amount * 0.6), date: b.issuedDate, method: "bank-transfer" as const, reference: `TT-${1000 + i}` }]
  return []
})
export const useInvoicePayments = createEntityStore<InvoicePayment>("invoice-payments", "IPAY", paySeed)

/* ---- vendors ---- */
const profileSeed: VendorProfile[] = vendorsData.map((v, i) => ({
  id: v.id,
  quality: Math.min(5, Math.round((v.rating + (i % 2 ? 0.2 : -0.1)) * 10) / 10),
  price: Math.min(5, Math.round((v.rating - 0.3 + (i % 3) * 0.2) * 10) / 10),
  delivery: Math.min(5, Math.round((v.rating - 0.1 + (i % 2) * 0.1) * 10) / 10),
  safety: Math.min(5, Math.round((v.rating + 0.1) * 10) / 10),
  blacklisted: false,
  licenceNo: `BCA-${20000 + i * 137}`,
  licenceExpiry: addDays([200, 25, 400, -12, 80, 12][i % 6]),
  insuranceExpiry: addDays([150, 300, 18, 90, -4, 240][i % 6]),
  prequal: { licence: true, insurance: i % 4 !== 2, safety: true, references: i % 3 !== 1, financials: i % 2 === 0 },
}))
export const useVendorProfiles = createEntityStore<VendorProfile>("vendor-profiles", "VPR", profileSeed)

const lifecycleSeed: ContractLifecycle[] = vendorContractsData.map((c, i) => {
  const third = Math.round(c.value / 3)
  return {
    id: c.id,
    stage: c.status === "completed" ? "closed" : c.status === "terminated" ? "closed" : "active",
    retentionPct: 5,
    signedDate: c.startDate,
    schedule: [
      { id: `${c.id}-m1`, label: "Mobilisation (30%)", dueDate: c.startDate, amount: Math.round(c.value * 0.3), paid: true },
      { id: `${c.id}-m2`, label: "Progress payment", dueDate: addDays(30 + i * 10), amount: third, paid: i % 2 === 0 },
      { id: `${c.id}-m3`, label: "Completion and retention release", dueDate: c.endDate, amount: c.value - Math.round(c.value * 0.3) - third, paid: false },
    ],
  }
})
export const useContractLifecycles = createEntityStore<ContractLifecycle>("contract-lifecycle", "CLC", lifecycleSeed)

const tenderSeed: Tender[] = [
  {
    id: "TND-001", title: "Structural steelwork - Block C", scope: "Supply, fabrication and erection of structural steel for Block C podium and tower.",
    siteName: "Marina View Residences", closingDate: addDays(9), status: "open",
    invited: ["NatSteel Holdings Pte Ltd", "Woh Hup Construction Services", "Pan-United Concrete"],
    bids: [
      { vendorName: "NatSteel Holdings Pte Ltd", amount: 2150000, durationDays: 150, technicalScore: 88 },
      { vendorName: "Woh Hup Construction Services", amount: 2290000, durationDays: 130, technicalScore: 92 },
    ],
  },
  {
    id: "TND-002", title: "Electrical fit-out - Level 1 to 6", scope: "Complete electrical fit-out including switchboards and containment.",
    siteName: "One Raffles Place Office", closingDate: addDays(-14), status: "closed",
    invited: ["United Power Engineering", "Hafary Holdings Limited"],
    bids: [
      { vendorName: "United Power Engineering", amount: 780000, durationDays: 90, technicalScore: 85 },
      { vendorName: "Hafary Holdings Limited", amount: 745000, durationDays: 110, technicalScore: 70 },
    ],
  },
]
export const useTenders = createEntityStore<Tender>("tenders", "TND", tenderSeed)

/* ---- documents ---- */
const versionSeed: DocumentVersion[] = documentsData.map((d, i) => ({
  id: `DVER-${String(i + 1).padStart(3, "0")}`,
  documentId: d.id,
  version: 1,
  fileName: `${d.name.replace(/[^A-Za-z0-9]+/g, "_")}_v1.${d.type === "photo" ? "jpg" : "pdf"}`,
  size: d.size,
  uploadedBy: d.uploadedBy,
  uploadedDate: d.uploadedDate,
  note: "Initial upload",
  status: "current" as const,
}))
export const useDocumentVersions = createEntityStore<DocumentVersion>("document-versions", "DVER", versionSeed)

/* ---- approvals history ---- */
const eventSeed: ApprovalEvent[] = approvalsData.flatMap((a, i) => {
  const evs: ApprovalEvent[] = [
    { id: `AEV-${String(i * 2 + 1).padStart(3, "0")}`, approvalId: a.id, action: "requested", by: a.requestedBy, at: a.requestDate },
  ]
  if (a.status !== "pending" && a.responseDate)
    evs.push({ id: `AEV-${String(i * 2 + 2).padStart(3, "0")}`, approvalId: a.id, action: a.status === "approved" ? "approved" : "rejected", by: a.approvedBy ?? "Approver", at: a.responseDate, comment: a.comments })
  return evs
})
export const useApprovalEvents = createEntityStore<ApprovalEvent>("approval-events", "AEV", eventSeed)

const opsStores = [
  useStockMovements, useRequisitions, useRfqs, useBudgetLines, useInvoicePayments, useVendorProfiles,
  useContractLifecycles, useTenders, useDocumentVersions, useApprovalEvents,
]

/**
 * These slices may be created after StoreHydrator already ran (route-level code splitting),
 * so every ops page calls this once on mount to load persisted data for slices still on seeds.
 */
export function rehydrateOpsStores() {
  opsStores.forEach((s) => {
    if (!s.persist.hasHydrated()) void s.persist.rehydrate()
  })
}
