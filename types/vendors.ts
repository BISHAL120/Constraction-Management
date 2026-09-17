import type { PaymentStatus } from "./index"

export interface Vendor {
  id: string
  name: string
  contactPerson: string
  phone: string
  email: string
  tradeType: string
  rating: number
  status: "active" | "inactive"
  projectsCompleted: number
  totalContracts: number
}

export interface VendorContract {
  id: string
  vendorName: string
  siteName: string
  projectName: string
  value: number
  startDate: string
  endDate: string
  status: "active" | "completed" | "terminated"
  description: string
}

export interface VendorPayment {
  id: string
  vendorName: string
  invoiceNo: string
  amount: number
  dueDate: string
  paidDate?: string
  status: PaymentStatus
}
