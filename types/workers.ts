import type { WorkerRole, PaymentStatus } from "./index"

export interface Worker {
  id: string
  name: string
  role: WorkerRole
  phone: string
  email: string
  avatarInitials: string
  skills: string[]
  experience: number
  dailyWage: number
  currentSite: string
  currentProject: string
  currentProjectId: string
  teamName: string
  teamId: string
  status: "available" | "assigned" | "on-leave" | "inactive"
  joinDate: string
  rating: number
  attendance: Attendance[]
  workHistory: WorkHistory[]
  documents: WorkerDocument[]
  certifications: Certification[]
}

export interface Attendance {
  month: string
  present: number
  absent: number
  total: number
}

export interface WorkHistory {
  projectId: string
  projectName: string
  siteName: string
  role: string
  startDate: string
  endDate: string
  performance: number
}

export interface WorkerDocument {
  id: string
  name: string
  type: "certificate" | "id" | "contract" | "medical" | "training"
  uploadedDate: string
  status: "verified" | "pending" | "expired"
}

export interface Certification {
  name: string
  issuer: string
  issueDate: string
  expiryDate: string
  status: "active" | "expired" | "pending"
}

export interface PayrollRecord {
  id: string
  workerId: string
  workerName: string
  month: string
  workDays: number
  dailyWage: number
  totalPay: number
  status: PaymentStatus
}
