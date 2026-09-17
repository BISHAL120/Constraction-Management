import type { UserRole } from "./index"

export interface Company {
  name: string
  address: string
  phone: string
  email: string
  website: string
  logo: string
  uen: string
  establishedYear: number
  employeeCount: number
}

export interface OrgUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarInitials: string
  status: "active" | "inactive"
  lastActive: string
  department: string
}
