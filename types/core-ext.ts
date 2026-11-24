export type Weather = "Sunny" | "Cloudy" | "Hazy" | "Rain" | "Storm"

export interface DiaryEntry {
  id: string
  siteId: string
  date: string
  weather: Weather
  tempC: number
  headcount: number
  workDone: string
  delays: string
  author: string
}

export interface SitePhoto {
  id: string
  siteId: string
  date: string
  caption: string
  area: string
  /** Index into the placeholder palette (mock images, no real upload). */
  tone: number
  author: string
}

export type IncidentType = "Near miss" | "First aid" | "Injury" | "Property damage" | "Unsafe act"
export type IncidentSeverity = "Low" | "Medium" | "High" | "Critical"
export type IncidentStatus = "Open" | "Investigating" | "Closed"

export interface Incident {
  id: string
  siteId: string
  date: string
  type: IncidentType
  severity: IncidentSeverity
  title: string
  description: string
  reportedBy: string
  status: IncidentStatus
  correctiveAction: string
}

export type ChangeOrderStatus = "Draft" | "Submitted" | "Approved" | "Rejected"

export interface ChangeOrder {
  id: string
  projectId: string
  title: string
  description: string
  requestedBy: string
  date: string
  priceImpact: number
  scheduleImpactDays: number
  status: ChangeOrderStatus
  decidedBy?: string
  decidedAt?: string
}

export type RfiStatus = "Open" | "Answered" | "Closed"

export interface Rfi {
  id: string
  projectId: string
  subject: string
  question: string
  raisedBy: string
  assignedTo: string
  date: string
  dueDate: string
  status: RfiStatus
  answer?: string
}

export type RiskStatus = "Open" | "Mitigating" | "Closed"

export interface Risk {
  id: string
  projectId: string
  title: string
  description: string
  probability: number
  impact: number
  owner: string
  mitigation: string
  status: RiskStatus
}

export interface TaskComment {
  id: string
  taskId: string
  author: string
  text: string
  date: string
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

/** Extra task fields keyed by the task id (the meta record id equals the task id). */
export interface TaskMeta {
  id: string
  subtasks: Subtask[]
  dependsOn: string[]
  startDate?: string
  estimateHours?: number
}

export interface ArchivedEntity {
  id: string
  kind: "site" | "project" | "team" | "worker"
}

export type AttendanceStatus = "present" | "half" | "absent" | "leave" | "holiday"

export interface AttendanceRecord {
  id: string
  workerId: string
  date: string
  status: AttendanceStatus
  clockIn?: string
  clockOut?: string
  overtimeHours: number
}

export type LeaveType = "Annual" | "Sick" | "Unpaid" | "Emergency"
export type LeaveStatus = "Pending" | "Approved" | "Rejected"

export interface LeaveRequest {
  id: string
  workerId: string
  type: LeaveType
  startDate: string
  endDate: string
  days: number
  reason: string
  status: LeaveStatus
  decidedBy?: string
}

export interface Allocation {
  id: string
  workerId: string
  projectId: string
  percent: number
}
