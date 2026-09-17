import type { PaymentStatus } from "./index"

export interface BudgetSummary {
  totalBudget: number
  totalSpent: number
  totalBilled: number
  totalCollected: number
}

export interface Expense {
  id: string
  category: string
  description: string
  amount: number
  date: string
  siteName: string
  projectName: string
  vendorName?: string
}

export interface BillingRecord {
  id: string
  clientName: string
  siteName: string
  amount: number
  issuedDate: string
  dueDate: string
  status: PaymentStatus
  description: string
}

export interface ProfitLossData {
  month: string
  revenue: number
  expenses: number
  profit: number
  margin: number
}

export interface BudgetAllocation {
  siteName: string
  budget: number
  spent: number
  remaining: number
  utilization: number
}
