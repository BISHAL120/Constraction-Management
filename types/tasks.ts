import type { TaskStatus, Priority } from "./index"

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  siteName: string
  projectName: string
  assignedTo: string
  assignedBy: string
  createdDate: string
  dueDate: string
  completedDate?: string
}

export interface Approval {
  id: string
  title: string
  taskId: string
  requestedBy: string
  approvedBy?: string
  status: "pending" | "approved" | "rejected"
  requestDate: string
  responseDate?: string
  comments?: string
}

export interface Snag {
  id: string
  title: string
  description: string
  severity: "minor" | "major" | "critical"
  siteName: string
  projectName: string
  reportedBy: string
  assignedTo: string
  status: "open" | "in-progress" | "resolved" | "closed"
  reportedDate: string
  resolvedDate?: string
}
