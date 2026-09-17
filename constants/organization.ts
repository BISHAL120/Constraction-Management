import { UserRole } from "@/types"
import type { Company, OrgUser } from "@/types/organization"

export const companyData: Company = {
  name: "ConstruManage Solutions Pte Ltd",
  address: "1 HarbourFront Walk, #12-05 HarbourFront Tower One, Singapore 098585",
  phone: "+65-62345678",
  email: "contact@construmange.sg",
  website: "www.construmange.sg",
  logo: "CM",
  uen: "201812345A",
  establishedYear: 2018,
  employeeCount: 128,
}

export const orgUsersData: OrgUser[] = [
  { id: "USR-001", name: "Alex Developer", email: "alex@construmange.sg", role: UserRole.Owner, avatarInitials: "AD", status: "active", lastActive: "2025-03-31", department: "Management" },
  { id: "USR-002", name: "Priya Sharma", email: "priya@construmange.sg", role: UserRole.Admin, avatarInitials: "PS", status: "active", lastActive: "2025-03-31", department: "Operations" },
  { id: "USR-003", name: "Tan Wei Ming", email: "weiming@construmange.sg", role: UserRole.SiteManager, avatarInitials: "TW", status: "active", lastActive: "2025-03-31", department: "Site Management" },
  { id: "USR-004", name: "Chen Li Hua", email: "lihua@construmange.sg", role: UserRole.Accountant, avatarInitials: "CL", status: "active", lastActive: "2025-03-30", department: "Finance" },
  { id: "USR-005", name: "Goh Kok Seng", email: "kokseng@construmange.sg", role: UserRole.TeamLead, avatarInitials: "GK", status: "active", lastActive: "2025-03-30", department: "Construction" },
  { id: "USR-006", name: "Koh Jia Sheng", email: "jiasheng.client@email.com", role: UserRole.Client, avatarInitials: "KJ", status: "active", lastActive: "2025-03-28", department: "External" },
  { id: "USR-007", name: "Fahmi Bin Hassan", email: "fahmi@construmange.sg", role: UserRole.Worker, avatarInitials: "FB", status: "inactive", lastActive: "2025-03-15", department: "Construction" },
]
