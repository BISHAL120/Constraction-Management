export interface Client {
  id: string
  name: string
  companyName: string
  companyType: string
  industry: string
  phone: string
  email: string
  address: string
  uen: string
  website?: string
  avatarInitials: string
  status: "active" | "inactive" | "lead"
  totalProjects: number
  totalSpent: number
  relationshipManager: string
  sinceYear: number
  notes: string
  contacts: ClientContact[]
  projectIds: string[]
  documents: ClientDocument[]
  activityLogs: ClientActivityLog[]
}

export interface ClientContact {
  name: string
  role: string
  phone: string
  email: string
  isPrimary: boolean
}

export interface ClientDocument {
  id: string
  name: string
  type: "contract" | "agreement" | "invoice" | "report" | "correspondence"
  date: string
  status: "signed" | "pending" | "draft"
}

export interface ClientActivityLog {
  id: string
  title: string
  description: string
  date: string
  type: "meeting" | "call" | "email" | "site-visit" | "milestone"
  user: string
}
