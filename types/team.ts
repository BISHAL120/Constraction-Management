import type { WorkType, TeamRole } from "./index"

export interface Team {
  id: string
  name: string
  leadName: string
  leadId: string
  memberCount: number
  formationDate: string
  completedProjects: number
  activeProjects: number
  avgPerformance: number
  avgTenure: number
  specialty: string
  skills: string[]
  workType: WorkType
  projectId: string
  projectName: string
  siteName: string
  status: "active" | "idle" | "completed"
  completedProjectIds: string[]
  upcomingProjectIds: string[]
  members: TeamMember[]
  activityLogs: TeamActivityLog[]
}

export interface TeamMember {
  id: string
  name: string
  role: TeamRole
  avatarInitials: string
  workerId?: string
  email?: string
  phone?: string
  joinDate?: string
  performance?: number
  skills?: string[]
}

export interface TeamActivityLog {
  id: string
  title: string
  description: string
  date: string
  type: "progress" | "issue" | "milestone" | "change" | "training"
  user: string
}
