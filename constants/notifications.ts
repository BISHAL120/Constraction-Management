import type { Notification } from "@/types/notifications"

export const notificationsData: Notification[] = [
  { id: "NOT-001", title: "Task Assigned", message: "Concrete pour inspection has been assigned to you at Punggol Northshore.", type: "task", read: false, createdAt: "2025-03-31T09:00:00", relatedUrl: "/tasks" },
  { id: "NOT-002", title: "Payment Received", message: "Invoice INV-001 payment of S$4,800,000 received from HDB (Punggol Northshore).", type: "payment", read: false, createdAt: "2025-03-31T08:30:00", relatedUrl: "/budget/billing" },
  { id: "NOT-003", title: "Approval Required", message: "Electrical wiring sign-off for Tampines GreenTerrace is pending your review.", type: "approval", read: false, createdAt: "2025-03-31T07:00:00", relatedUrl: "/tasks/approvals" },
  { id: "NOT-004", title: "Low Stock Alert", message: "MCB Distribution Boards (28 units) are below minimum stock level of 40.", type: "alert", read: true, createdAt: "2025-03-30T14:00:00", relatedUrl: "/materials/inventory" },
  { id: "NOT-005", title: "Milestone Reached", message: "Punggol Northshore Block D structural frame has reached 100% completion.", type: "info", read: true, createdAt: "2025-03-30T11:00:00", relatedUrl: "/projects/PRJ-001" },
  { id: "NOT-006", title: "Rent Due Reminder", message: "Grace Tan's March rent of S$3,500 is still pending.", type: "payment", read: true, createdAt: "2025-03-29T09:00:00", relatedUrl: "/rentals" },
  { id: "NOT-007", title: "New Site Registered", message: "Marina View Residences has been registered under Tanjong Pagar district.", type: "info", read: true, createdAt: "2025-03-28T16:00:00", relatedUrl: "/sites/SITE-008" },
]
