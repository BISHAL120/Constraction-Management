import { PaymentStatus } from "@/types"
import type { BudgetSummary, Expense, BillingRecord, ProfitLossData, BudgetAllocation } from "@/types/budget"

export const budgetSummary: BudgetSummary = {
  totalBudget: 72200000,
  totalSpent: 47230000,
  totalBilled: 24500000,
  totalCollected: 21800000,
}

export const expensesData: Expense[] = [
  { id: "EXP-001", category: "Labour", description: "Structural team wages - March", amount: 124800, date: "2025-03-31", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure" },
  { id: "EXP-002", category: "Materials", description: "Cement purchase - 200 bags", amount: 1700, date: "2025-03-15", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure", vendorName: "Cement Industries of Singapore" },
  { id: "EXP-003", category: "Materials", description: "Steel reinforcement - 15 tonnes", amount: 14700, date: "2025-03-10", siteName: "Woodlands South Condo", projectName: "Woodlands South Construction", vendorName: "NatSteel Holdings" },
  { id: "EXP-004", category: "Equipment", description: "Tower crane rental - 20 days", amount: 32000, date: "2025-03-20", siteName: "Jurong East Gateway", projectName: "Jurong East Electrical" },
  { id: "EXP-005", category: "Labour", description: "Electrical team wages - March", amount: 87400, date: "2025-03-31", siteName: "Tampines GreenTerrace", projectName: "Tampines GreenTerrace Electrical" },
  { id: "EXP-006", category: "Materials", description: "PVC pipes - 1000 metres", amount: 4500, date: "2025-03-12", siteName: "Jurong East Gateway", projectName: "Jurong East Electrical", vendorName: "Hup Lee Plumbing Supply" },
  { id: "EXP-007", category: "Subcontractor", description: "Interior design consultation", amount: 18500, date: "2025-03-05", siteName: "Bukit Timah Luxury Villas", projectName: "Bukit Timah Villa Interiors" },
  { id: "EXP-008", category: "Utilities", description: "Site utilities - March", amount: 12800, date: "2025-03-31", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure" },
  { id: "EXP-009", category: "Materials", description: "Porcelain tiles - 150 boxes", amount: 7200, date: "2025-03-18", siteName: "Bukit Timah Luxury Villas", projectName: "Bukit Timah Villa Interiors", vendorName: "Hafary Holdings" },
  { id: "EXP-010", category: "Labour", description: "Plumbing team wages - March", amount: 61250, date: "2025-03-31", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Plumbing" },
]

export const billingData: BillingRecord[] = [
  { id: "INV-001", clientName: "HDB (Punggol Northshore)", siteName: "Punggol Northshore BTO", amount: 4800000, issuedDate: "2025-03-01", dueDate: "2025-04-15", status: PaymentStatus.Paid, description: "Construction milestone - 72% completion" },
  { id: "INV-002", clientName: "Jurong East Gateway Pte Ltd", siteName: "Jurong East Gateway", amount: 3600000, issuedDate: "2025-03-05", dueDate: "2025-04-20", status: PaymentStatus.Partial, description: "Phase 2 electrical installation" },
  { id: "INV-003", clientName: "Tampines Executive Condo Ltd", siteName: "Tampines GreenTerrace", amount: 2800000, issuedDate: "2025-03-10", dueDate: "2025-04-25", status: PaymentStatus.Paid, description: "Final electrical inspection & handover" },
  { id: "INV-004", clientName: "Bukit Timah Development Pte Ltd", siteName: "Bukit Timah Luxury Villas", amount: 1800000, issuedDate: "2025-03-15", dueDate: "2025-05-01", status: PaymentStatus.Pending, description: "Design concept approval milestone" },
  { id: "INV-005", clientName: "Woodlands South Development Pte Ltd", siteName: "Woodlands South Condo", amount: 4200000, issuedDate: "2025-03-20", dueDate: "2025-05-05", status: PaymentStatus.Overdue, description: "Construction milestone - 55% completion" },
]

export const profitLossData: ProfitLossData[] = [
  { month: "Jan", revenue: 980000, expenses: 620000, profit: 360000, margin: 36.7 },
  { month: "Feb", revenue: 1050000, expenses: 680000, profit: 370000, margin: 35.2 },
  { month: "Mar", revenue: 1120000, expenses: 710000, profit: 410000, margin: 36.6 },
  { month: "Apr", revenue: 1200000, expenses: 740000, profit: 460000, margin: 38.3 },
  { month: "May", revenue: 1180000, expenses: 730000, profit: 450000, margin: 38.1 },
  { month: "Jun", revenue: 1350000, expenses: 800000, profit: 550000, margin: 40.7 },
  { month: "Jul", revenue: 1420000, expenses: 850000, profit: 570000, margin: 40.1 },
]

export const budgetAllocations: BudgetAllocation[] = [
  { siteName: "Punggol Northshore BTO", budget: 8500000, spent: 6120000, remaining: 2380000, utilization: 72 },
  { siteName: "Jurong East Gateway", budget: 12000000, spent: 5760000, remaining: 6240000, utilization: 48 },
  { siteName: "Tampines GreenTerrace", budget: 6800000, spent: 5984000, remaining: 816000, utilization: 88 },
  { siteName: "Bukit Timah Luxury Villas", budget: 18000000, spent: 1440000, remaining: 16560000, utilization: 8 },
  { siteName: "Woodlands South Condo", budget: 9500000, spent: 5225000, remaining: 4275000, utilization: 55 },
  { siteName: "One Raffles Place Office", budget: 22000000, spent: 20900000, remaining: 1100000, utilization: 95 },
  { siteName: "Sengkeng Riverside BTO", budget: 5200000, spent: 4940000, remaining: 260000, utilization: 95 },
  { siteName: "Marina View Residences", budget: 15000000, spent: 2250000, remaining: 12750000, utilization: 15 },
]
