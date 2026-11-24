/** Extra entities for the commercial modules (properties, sales, rentals, clients). */

export type LeadStage =
  | "lead" | "contacted" | "site-visit" | "negotiation" | "booked" | "contracted" | "handover"
export type LeadSource = "website" | "agent" | "walk-in" | "referral"

export interface Lead {
  id: string
  name: string
  phone: string
  email: string
  source: LeadSource
  /** 0-100 qualification score. */
  score: number
  stage: LeadStage
  budget: number
  interestedUnitId?: string
  agentId?: string
  notes: string
  createdAt: string
}

export interface Agent {
  id: string
  name: string
  phone: string
  email: string
  agency: string
  /** Commission percentage of the net sale price. */
  commissionRate: number
  status: "active" | "inactive"
}

export type BookingStage = "reservation" | "agreement" | "payment"

/** Extra booking data keyed by booking id (the id equals the booking id). */
export interface BookingExt {
  id: string
  unitId?: string
  agentId?: string
  leadId?: string
  stage: BookingStage
  discount: number
  reservationFee: number
  commissionPaid?: boolean
}

/** Extra unit data keyed by unit id. */
export interface UnitExt {
  id: string
  building: string
  finishes: string
  tenure: string
  completionYear: number
  amenities: string[]
  photos: string[]
  tourUrl: string
}

export interface PriceHistoryEntry {
  id: string
  unitId: string
  date: string
  price: number
  note: string
}

export type MaintenanceStatus = "open" | "assigned" | "in-progress" | "resolved"
export interface MaintenanceRequest {
  id: string
  unitName: string
  unitId?: string
  tenantId?: string
  source: "facility" | "tenant"
  title: string
  description: string
  priority: "low" | "medium" | "high"
  status: MaintenanceStatus
  reportedBy: string
  assignedTo?: string
  createdAt: string
}

export type ClientType = "buyer" | "tenant" | "b2b" | "investor"
/** Extra client data keyed by client id. */
export interface ClientMeta {
  id: string
  type: ClientType
  tags: string[]
  owner: string
  nps?: number
}

export type ActivityKind = "call" | "email" | "meeting" | "note"
export interface ClientActivity {
  id: string
  clientId: string
  kind: ActivityKind
  title: string
  notes: string
  date: string
  followUpDate?: string
  followUpDone?: boolean
  taskId?: string
  channel?: "email" | "whatsapp" | "sms"
}

export type OpportunityStage = "prospecting" | "proposal" | "negotiation" | "won" | "lost"
export interface Opportunity {
  id: string
  clientId: string
  title: string
  value: number
  stage: OpportunityStage
  closeDate: string
  owner: string
}

export interface CommTemplate {
  id: string
  name: string
  channel: "email" | "whatsapp" | "sms"
  subject: string
  body: string
}

export type ApplicationStage = "application" | "screening" | "approved" | "rejected"
export interface RentalApplication {
  id: string
  applicantName: string
  phone: string
  email: string
  unitId: string
  unitName: string
  siteName: string
  monthlyRent: number
  monthlyIncome: number
  stage: ApplicationStage
  creditCheck: "pending" | "pass" | "fail"
  idVerified: boolean
  createdAt: string
}

export interface Deposit {
  id: string
  status: "held" | "partial-refund" | "refunded"
  deductions: number
  note: string
}

export interface ChecklistItem { label: string; done: boolean }
export interface Checklist {
  id: string
  tenantId: string
  kind: "move-in" | "move-out"
  items: ChecklistItem[]
}
