import { PaymentStatus } from "@/types"
import type { Vendor, VendorContract, VendorPayment } from "@/types/vendors"

export const vendorsData: Vendor[] = [
  { id: "VEN-001", name: "Cement Industries of Singapore", contactPerson: "Steven Wong", phone: "+65-62881234", email: "steven@cis.com.sg", tradeType: "Materials", rating: 4.5, status: "active", projectsCompleted: 22, totalContracts: 30 },
  { id: "VEN-002", name: "NatSteel Holdings Pte Ltd", contactPerson: "Kelvin Tan", phone: "+65-62666688", email: "kelvin@natsteel.com.sg", tradeType: "Materials", rating: 4.7, status: "active", projectsCompleted: 38, totalContracts: 45 },
  { id: "VEN-003", name: "Woh Hup Construction Services", contactPerson: "Eric Chua", phone: "+65-68421800", email: "eric@wohhup.com.sg", tradeType: "Subcontractor", rating: 4.4, status: "active", projectsCompleted: 12, totalContracts: 15 },
  { id: "VEN-004", name: "United Power Engineering", contactPerson: "Lim Cher Kheng", phone: "+65-65552288", email: "ck@unitedpower.sg", tradeType: "Electrical", rating: 4.6, status: "active", projectsCompleted: 18, totalContracts: 22 },
  { id: "VEN-005", name: "Hafary Holdings Limited", contactPerson: "Lim Chee Kiang", phone: "+65-64811888", email: "ck@hafary.com.sg", tradeType: "Materials", rating: 4.6, status: "active", projectsCompleted: 28, totalContracts: 35 },
  { id: "VEN-006", name: "Pan-United Concrete", contactPerson: "Victor Seah", phone: "+65-68238000", email: "victor@panunited.com.sg", tradeType: "Materials", rating: 4.0, status: "inactive", projectsCompleted: 8, totalContracts: 12 },
]

export const vendorContractsData: VendorContract[] = [
  { id: "VCT-001", vendorName: "Cement Industries of Singapore", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure", value: 850000, startDate: "2024-03-01", endDate: "2026-03-31", status: "active", description: "Cement and aggregate supply for the entire project duration." },
  { id: "VCT-002", vendorName: "NatSteel Holdings Pte Ltd", siteName: "Woodlands South Condo", projectName: "Woodlands South Construction", value: 720000, startDate: "2024-05-01", endDate: "2026-04-30", status: "active", description: "Steel reinforcement bar supply for superstructure." },
  { id: "VCT-003", vendorName: "United Power Engineering", siteName: "Jurong East Gateway", projectName: "Jurong East Electrical", value: 350000, startDate: "2024-07-01", endDate: "2026-06-30", status: "active", description: "Electrical materials and switchboard supply for mixed-use development." },
  { id: "VCT-004", vendorName: "Hafary Holdings Limited", siteName: "Bukit Timah Luxury Villas", projectName: "Bukit Timah Villa Interiors", value: 480000, startDate: "2025-02-01", endDate: "2027-06-30", status: "active", description: "Premium tiles, marble, and stone supply for 12 luxury villas." },
  { id: "VCT-005", vendorName: "Woh Hup Construction Services", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure", value: 1250000, startDate: "2024-04-01", endDate: "2025-12-31", status: "completed", description: "Subcontract for superstructure concrete works." },
]

export const vendorPaymentsData: VendorPayment[] = [
  { id: "VPAY-001", vendorName: "Cement Industries of Singapore", invoiceNo: "INV-CIS-001", amount: 1700, dueDate: "2025-04-15", paidDate: "2025-04-10", status: PaymentStatus.Paid },
  { id: "VPAY-002", vendorName: "NatSteel Holdings Pte Ltd", invoiceNo: "INV-NSH-002", amount: 14700, dueDate: "2025-04-10", status: PaymentStatus.Pending },
  { id: "VPAY-003", vendorName: "United Power Engineering", invoiceNo: "INV-UPE-003", amount: 4500, dueDate: "2025-04-20", paidDate: "2025-04-18", status: PaymentStatus.Paid },
  { id: "VPAY-004", vendorName: "Hafary Holdings Limited", invoiceNo: "INV-HH-004", amount: 7200, dueDate: "2025-04-25", status: PaymentStatus.Pending },
  { id: "VPAY-005", vendorName: "Woh Hup Construction Services", invoiceNo: "INV-WHC-005", amount: 350000, dueDate: "2025-03-30", paidDate: "2025-03-28", status: PaymentStatus.Paid },
]
