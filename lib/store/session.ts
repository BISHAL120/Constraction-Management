import { create } from "zustand"
import { persist } from "zustand/middleware"
import { UserRole } from "@/types"
import { permissionsStore, usePermissions } from "./permissions"

export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve"

export type ModuleKey =
  | "dashboard" | "sites" | "projects" | "map" | "team" | "workers" | "materials"
  | "budget" | "vendors" | "documents" | "tasks" | "properties" | "sales" | "rentals"
  | "clients" | "reports" | "notifications" | "organization"

interface SessionState {
  role: UserRole
  setRole: (role: UserRole) => void
}

/** Demo "who am I" switcher. Persisted so the chosen role survives refresh. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({ role: UserRole.Owner, setRole: (role) => set({ role }) }),
    { name: "cm:session" },
  ),
)

const ALL: PermissionAction[] = ["view", "create", "edit", "delete", "approve"]
const EDIT: PermissionAction[] = ["view", "create", "edit"]
const VIEW: PermissionAction[] = ["view"]

const FINANCE: ModuleKey[] = ["budget", "vendors", "reports"]
const FIELD: ModuleKey[] = ["sites", "projects", "map", "team", "workers", "materials", "tasks", "documents"]
const SALES: ModuleKey[] = ["properties", "sales", "rentals", "clients"]

/** Built-in permission matrix, used until an admin edits the matrix in Organization > Roles. */
export function defaultCan(role: UserRole, module: ModuleKey, action: PermissionAction): boolean {
  const allowed = ((): PermissionAction[] => {
    switch (role) {
      case UserRole.Owner:
      case UserRole.Admin:
        return ALL
      case UserRole.SiteManager:
        return FIELD.includes(module) ? ALL : module === "organization" ? VIEW : VIEW
      case UserRole.TeamLead:
        return FIELD.includes(module) ? EDIT : VIEW
      case UserRole.Accountant:
        return FINANCE.includes(module) ? ALL : VIEW
      case UserRole.Client:
        return ["dashboard", "projects", "documents", "notifications"].includes(module) ? VIEW : []
      default:
        return module === "tasks" ? EDIT : VIEW
    }
  })()
  if (module === "organization" && role !== UserRole.Owner && role !== UserRole.Admin) {
    return action === "view" && allowed.includes("view")
  }
  if (SALES.includes(module) && (role === UserRole.TeamLead || role === UserRole.Worker)) {
    return action === "view"
  }
  return allowed.includes(action)
}

/** Permission check. Reads the editable matrix (Organization > Roles) when present, else the defaults. */
export function can(role: UserRole, module: ModuleKey, action: PermissionAction): boolean {
  const override = permissionsStore.getState().overrides?.[role]?.[module]
  if (override) return override.includes(action)
  return defaultCan(role, module, action)
}

/** Hook form: `const allow = useCan(); allow("projects", "create")`. */
export function useCan() {
  const role = useSession((s) => s.role)
  // Subscribe so the UI updates when the matrix is edited.
  usePermissions((s) => s.overrides)
  return (module: ModuleKey, action: PermissionAction) => can(role, module, action)
}
