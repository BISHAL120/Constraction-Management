"use client"

import { useMemo, useState } from "react"
import { RiEyeLine, RiRestartLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { toast } from "@/components/base/toast/toast"
import { ROLE_LIST } from "@/constants/organization-ext"
import { logAudit } from "@/lib/store/audit"
import { usePermissions } from "@/lib/store/permissions"
import { defaultCan, useCan, useSession, type ModuleKey } from "@/lib/store/session"
import type { PermissionAction } from "@/types/organization-ext"
import { UserRole } from "@/types"
import { cx } from "@/utils/cx"
import { Panel } from "./kit/page-kit"

const ACTIONS: PermissionAction[] = ["view", "create", "edit", "delete", "approve"]

export const PERMISSION_MODULES: { key: ModuleKey; label: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "sites", label: "Sites" },
  { key: "projects", label: "Projects" },
  { key: "map", label: "Map" },
  { key: "team", label: "Team" },
  { key: "workers", label: "Workers" },
  { key: "materials", label: "Materials" },
  { key: "budget", label: "Budget" },
  { key: "vendors", label: "Vendors" },
  { key: "documents", label: "Documents" },
  { key: "tasks", label: "Tasks" },
  { key: "properties", label: "Properties" },
  { key: "sales", label: "Sales" },
  { key: "rentals", label: "Rentals" },
  { key: "clients", label: "Clients" },
  { key: "reports", label: "Reports" },
  { key: "notifications", label: "Notifications" },
  { key: "organization", label: "Organization" },
]

export function RolesMatrix() {
  const overrides = usePermissions((s) => s.overrides)
  const setOverrides = usePermissions((s) => s.setOverrides)
  const setRole = useSession((s) => s.setRole)
  const current = useSession((s) => s.role)
  const canEdit = useCan()("organization", "edit")
  const [role, setSelected] = useState<UserRole>(UserRole.SiteManager)
  const locked = role === UserRole.Owner || !canEdit

  const allowed = useMemo(() => {
    const out: Record<string, PermissionAction[]> = {}
    for (const m of PERMISSION_MODULES) {
      out[m.key] = overrides?.[role]?.[m.key] ?? ACTIONS.filter((a) => defaultCan(role, m.key, a))
    }
    return out
  }, [overrides, role])

  const toggle = (module: ModuleKey, action: PermissionAction, on: boolean) => {
    const list = allowed[module]
    let next = on ? Array.from(new Set([...list, action])) : list.filter((a) => a !== action)
    // Anything beyond view needs view; removing view removes everything.
    if (on && action !== "view" && !next.includes("view")) next = ["view", ...next]
    if (!on && action === "view") next = []
    setOverrides({
      ...(overrides ?? {}),
      [role]: { ...(overrides?.[role] ?? {}), [module]: next },
    })
    logAudit("update", "Permissions", `${role}: ${on ? "granted" : "revoked"} ${action} on ${module}`)
  }

  const reset = () => {
    if (!overrides) return
    const { [role]: _removed, ...rest } = overrides
    void _removed
    setOverrides(Object.keys(rest).length ? rest : null)
    logAudit("update", "Permissions", `Reset ${role} to defaults`)
    toast(`${role} reset to defaults`, { status: "success" })
  }

  return (
    <Panel
      title="Roles and permissions"
      description="Choose what each role can do per module. Changes are enforced across the app straight away."
      actions={
        <>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiEyeLine}
            disabled={current === role}
            onClick={() => {
              setRole(role)
              toast(`Now viewing the app as ${role}`, { status: "success" })
            }}
          >
            {current === role ? "Viewing as this role" : "View app as this role"}
          </Button>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiRestartLine}
            disabled={locked || !overrides?.[role]}
            onClick={reset}
          >
            Reset role
          </Button>
        </>
      }
    >
      <div role="radiogroup" aria-label="Role" className="flex flex-wrap gap-2">
        {ROLE_LIST.map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={role === r}
            onClick={() => setSelected(r)}
            className={cx(
              "h-9 cursor-pointer rounded-full border px-3 text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              role === r
                ? "border-border-button-active bg-background-secondary-default text-text-primary"
                : "border-border-button-default text-text-secondary hover:bg-background-secondary-default",
            )}
          >
            {r}
          </button>
        ))}
      </div>
      {role === UserRole.Owner && (
        <p className="text-body-regular text-text-secondary">The Owner role always has full access and cannot be edited.</p>
      )}
      {!canEdit && role !== UserRole.Owner && (
        <p className="text-body-regular text-text-secondary">Your current role can view permissions but not change them.</p>
      )}
      <div className="overflow-hidden rounded-2xl border border-border-button-default">
        <div className="grid grid-cols-[minmax(0,1fr)_repeat(5,44px)] items-center gap-x-1 bg-background-secondary-default px-3 py-2 text-caption-1-semibold text-text-secondary sm:grid-cols-[minmax(0,1fr)_repeat(5,72px)]">
          <span>Module</span>
          {ACTIONS.map((a) => (
            <span key={a} className="text-center capitalize">
              <span className="sm:hidden">{a.slice(0, 3)}</span>
              <span className="hidden sm:inline">{a}</span>
            </span>
          ))}
        </div>
        <ul>
          {PERMISSION_MODULES.map((m) => (
            <li
              key={m.key}
              className="grid grid-cols-[minmax(0,1fr)_repeat(5,44px)] items-center gap-x-1 border-t border-separator-border px-3 py-1 sm:grid-cols-[minmax(0,1fr)_repeat(5,72px)]"
            >
              <span className="truncate text-body-medium text-text-primary">{m.label}</span>
              {ACTIONS.map((a) => (
                <span key={a} className="flex justify-center py-2">
                  <Checkbox
                    aria-label={`${role} can ${a} ${m.label}`}
                    isSelected={role === UserRole.Owner || allowed[m.key].includes(a)}
                    isDisabled={locked}
                    onChange={(on) => toggle(m.key, a, on)}
                  />
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
