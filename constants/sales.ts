import { PaymentStatus } from "@/types"
import type { Booking, InstallmentPlan } from "@/types/sales"

export const bookingsData: Booking[] = [
  { id: "BKG-001", buyerName: "Koh Jia Sheng", buyerPhone: "+65-91234001", buyerEmail: "jiasheng.koh@email.com", unitName: "Punggol Northshore - #08-15", siteName: "Punggol Northshore BTO", bookingDate: "2025-02-15", totalPrice: 558000, downPayment: 111600, status: "active", paymentPlan: "24 monthly instalments via CPF" },
  { id: "BKG-002", buyerName: "Angeline Lim", buyerPhone: "+65-91234002", buyerEmail: "angeline.lim@email.com", unitName: "Tampines GreenTerrace - #03-08", siteName: "Tampines GreenTerrace", bookingDate: "2024-11-01", totalPrice: 628000, downPayment: 125600, status: "completed", paymentPlan: "18 monthly instalments via bank loan" },
  { id: "BKG-003", buyerName: "Muthu Krishnan", buyerPhone: "+65-91234003", buyerEmail: "muthu.k@email.com", unitName: "Sengkeng Riverside - #06-18", siteName: "Sengkeng Riverside BTO", bookingDate: "2024-08-20", totalPrice: 488000, downPayment: 97600, status: "completed", paymentPlan: "12 monthly instalments via HDB loan" },
  { id: "BKG-004", buyerName: "Siti Nurhaliza", buyerPhone: "+65-91234004", buyerEmail: "siti.n@email.com", unitName: "Woodlands South - #07-12", siteName: "Woodlands South Condo", bookingDate: "2025-03-01", totalPrice: 650000, downPayment: 130000, status: "active", paymentPlan: "24 monthly instalments via bank loan" },
  { id: "BKG-005", buyerName: "Desmond Lee", buyerPhone: "+65-91234005", buyerEmail: "desmond.lee@email.com", unitName: "Marina View - #35-01 Penthouse", siteName: "Marina View Residences", bookingDate: "2025-03-10", totalPrice: 5200000, downPayment: 1040000, status: "active", paymentPlan: "36 monthly instalments via bank loan" },
]

export const installmentPlansData: InstallmentPlan[] = [
  { id: "INS-001", bookingId: "BKG-001", installmentNo: 1, dueDate: "2025-03-15", amount: 18600, paidDate: "2025-03-14", status: PaymentStatus.Paid },
  { id: "INS-002", bookingId: "BKG-001", installmentNo: 2, dueDate: "2025-04-15", amount: 18600, paidDate: "2025-04-13", status: PaymentStatus.Paid },
  { id: "INS-003", bookingId: "BKG-001", installmentNo: 3, dueDate: "2025-05-15", amount: 18600, status: PaymentStatus.Pending },
  { id: "INS-004", bookingId: "BKG-001", installmentNo: 4, dueDate: "2025-06-15", amount: 18600, status: PaymentStatus.Pending },
  { id: "INS-005", bookingId: "BKG-001", installmentNo: 5, dueDate: "2025-07-15", amount: 18600, status: PaymentStatus.Pending },
  { id: "INS-006", bookingId: "BKG-004", installmentNo: 1, dueDate: "2025-04-01", amount: 21667, paidDate: "2025-03-30", status: PaymentStatus.Paid },
  { id: "INS-007", bookingId: "BKG-004", installmentNo: 2, dueDate: "2025-05-01", amount: 21667, status: PaymentStatus.Pending },
  { id: "INS-008", bookingId: "BKG-005", installmentNo: 1, dueDate: "2025-04-10", amount: 115556, paidDate: "2025-04-08", status: PaymentStatus.Paid },
  { id: "INS-009", bookingId: "BKG-005", installmentNo: 2, dueDate: "2025-05-10", amount: 115556, status: PaymentStatus.Pending },
  { id: "INS-010", bookingId: "BKG-005", installmentNo: 3, dueDate: "2025-06-10", amount: 115556, status: PaymentStatus.Pending },
]
