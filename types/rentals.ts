import type { PaymentStatus } from "./index"

export interface Tenant {
  id: string
  name: string
  phone: string
  email: string
  unitName: string
  siteName: string
  leaseStart: string
  leaseEnd: string
  monthlyRent: number
  securityDeposit: number
  status: "active" | "expiring" | "terminated"
  avatarInitials: string
}

export interface LeaseAgreement {
  id: string
  tenantName: string
  unitName: string
  siteName: string
  startDate: string
  endDate: string
  monthlyRent: number
  depositAmount: number
  terms: string
  status: "active" | "expired" | "terminated"
}

export interface RentPayment {
  id: string
  tenantName: string
  unitName: string
  month: string
  amount: number
  dueDate: string
  paidDate?: string
  status: PaymentStatus
}
