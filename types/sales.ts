import type { PaymentStatus } from "./index"

export interface Booking {
  id: string
  buyerName: string
  buyerPhone: string
  buyerEmail: string
  unitName: string
  siteName: string
  bookingDate: string
  totalPrice: number
  downPayment: number
  status: "active" | "cancelled" | "completed"
  paymentPlan: string
}

export interface InstallmentPlan {
  id: string
  bookingId: string
  installmentNo: number
  dueDate: string
  amount: number
  paidDate?: string
  status: PaymentStatus
}
