import type { ReportTemplate, ReportData } from "@/types/reports"

export const reportTemplatesData: ReportTemplate[] = [
  { id: "RPT-001", name: "Financial Summary", description: "Revenue, expenses, and profit overview across all sites.", type: "financial", icon: "financial", lastGenerated: "2025-03-31" },
  { id: "RPT-002", name: "Project Progress", description: "Completion status and milestone tracking per project.", type: "progress", icon: "progress", lastGenerated: "2025-03-30" },
  { id: "RPT-003", name: "Worker Attendance", description: "Monthly attendance and payroll summary for all workers.", type: "worker", icon: "worker", lastGenerated: "2025-03-31" },
  { id: "RPT-004", name: "Material Inventory", description: "Stock levels, low stock alerts, and inventory valuation.", type: "material", icon: "material", lastGenerated: "2025-03-28" },
  { id: "RPT-005", name: "Sales Pipeline", description: "Active bookings, installment collections, and revenue forecast.", type: "sales", icon: "sales", lastGenerated: "2025-03-29" },
  { id: "RPT-006", name: "Rental Performance", description: "Occupancy rates, rent collection, and lease expiry tracking.", type: "rental", icon: "rental", lastGenerated: "2025-03-30" },
  { id: "RPT-007", name: "Budget vs Actual", description: "Budget utilization analysis per site and project.", type: "financial", icon: "financial" },
  { id: "RPT-008", name: "Worker Productivity", description: "Task completion rates and worker performance metrics.", type: "worker", icon: "worker" },
]

export const reportData: ReportData = {
  title: "Financial Summary - March 2025",
  type: "financial",
  generatedDate: "2025-03-31",
  summary: {
    "Total Revenue": "$485,000",
    "Total Expenses": "$310,000",
    "Net Profit": "$175,000",
    "Profit Margin": "36.1%",
    "Active Sites": "8",
    "Active Projects": "24",
  },
}
