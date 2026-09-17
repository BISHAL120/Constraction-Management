import { PaymentStatus } from "@/types"
import type { Tenant, LeaseAgreement, RentPayment } from "@/types/rentals"

export const tenantsData: Tenant[] = [
  { id: "TNT-001", name: "Ng Wei Liang", phone: "+65-91235001", email: "weiliang.ng@email.com", unitName: "Tampines GreenTerrace - #12-06", siteName: "Tampines GreenTerrace", leaseStart: "2024-06-01", leaseEnd: "2025-05-31", monthlyRent: 3800, securityDeposit: 11400, status: "active", avatarInitials: "NW" },
  { id: "TNT-002", name: "TechCorp Solutions Pte Ltd", phone: "+65-91235002", email: "admin@techcorp.sg", unitName: "One Raffles Place - #22-04", siteName: "One Raffles Place Office", leaseStart: "2024-01-01", leaseEnd: "2026-12-31", monthlyRent: 22000, securityDeposit: 66000, status: "active", avatarInitials: "TC" },
  { id: "TNT-003", name: "Diana Koh", phone: "+65-91235003", email: "diana.koh@email.com", unitName: "Sengkeng Riverside - #10-04", siteName: "Sengkeng Riverside BTO", leaseStart: "2024-03-01", leaseEnd: "2025-02-28", monthlyRent: 2600, securityDeposit: 7800, status: "expiring", avatarInitials: "DK" },
  { id: "TNT-004", name: "Ramesh Suppiah", phone: "+65-91235004", email: "ramesh.s@email.com", unitName: "Sengkeng Riverside - #03-12", siteName: "Sengkeng Riverside BTO", leaseStart: "2023-08-01", leaseEnd: "2024-07-31", monthlyRent: 2400, securityDeposit: 7200, status: "terminated", avatarInitials: "RS" },
  { id: "TNT-005", name: "Grace Tan", phone: "+65-91235005", email: "grace.tan@email.com", unitName: "Tampines GreenTerrace - #08-03", siteName: "Tampines GreenTerrace", leaseStart: "2025-01-01", leaseEnd: "2025-12-31", monthlyRent: 3500, securityDeposit: 10500, status: "active", avatarInitials: "GT" },
]

export const leaseData: LeaseAgreement[] = [
  { id: "LSE-001", tenantName: "Ng Wei Liang", unitName: "Tampines GreenTerrace - #12-06", siteName: "Tampines GreenTerrace", startDate: "2024-06-01", endDate: "2025-05-31", monthlyRent: 3800, depositAmount: 11400, terms: "12-month lease. No subletting. Landlord responsible for maintenance. 2-month notice for renewal.", status: "active" },
  { id: "LSE-002", tenantName: "TechCorp Solutions Pte Ltd", unitName: "One Raffles Place - #22-04", siteName: "One Raffles Place Office", startDate: "2024-01-01", endDate: "2026-12-31", monthlyRent: 22000, depositAmount: 66000, terms: "36-month commercial lease. Annual 4% rent escalation. Includes 2 parking lots. Right of first refusal.", status: "active" },
  { id: "LSE-003", tenantName: "Diana Koh", unitName: "Sengkeng Riverside - #10-04", siteName: "Sengkeng Riverside BTO", startDate: "2024-03-01", endDate: "2025-02-28", monthlyRent: 2600, depositAmount: 7800, terms: "12-month lease. Renewal option with 1-month notice.", status: "active" },
]

export const rentPaymentsData: RentPayment[] = [
  { id: "RNT-001", tenantName: "Ng Wei Liang", unitName: "Tampines GreenTerrace - #12-06", month: "Mar 2025", amount: 3800, dueDate: "2025-03-05", paidDate: "2025-03-03", status: PaymentStatus.Paid },
  { id: "RNT-002", tenantName: "Ng Wei Liang", unitName: "Tampines GreenTerrace - #12-06", month: "Feb 2025", amount: 3800, dueDate: "2025-02-05", paidDate: "2025-02-04", status: PaymentStatus.Paid },
  { id: "RNT-003", tenantName: "TechCorp Solutions Pte Ltd", unitName: "One Raffles Place - #22-04", month: "Mar 2025", amount: 22000, dueDate: "2025-03-05", paidDate: "2025-03-01", status: PaymentStatus.Paid },
  { id: "RNT-004", tenantName: "TechCorp Solutions Pte Ltd", unitName: "One Raffles Place - #22-04", month: "Feb 2025", amount: 22000, dueDate: "2025-02-05", paidDate: "2025-02-02", status: PaymentStatus.Paid },
  { id: "RNT-005", tenantName: "Diana Koh", unitName: "Sengkeng Riverside - #10-04", month: "Mar 2025", amount: 2600, dueDate: "2025-03-05", paidDate: "2025-03-05", status: PaymentStatus.Paid },
  { id: "RNT-006", tenantName: "Grace Tan", unitName: "Tampines GreenTerrace - #08-03", month: "Mar 2025", amount: 3500, dueDate: "2025-03-05", status: PaymentStatus.Pending },
  { id: "RNT-007", tenantName: "Grace Tan", unitName: "Tampines GreenTerrace - #08-03", month: "Feb 2025", amount: 3500, dueDate: "2025-02-05", paidDate: "2025-02-07", status: PaymentStatus.Paid },
]
