"use client"

import { auditSeed } from "@/constants/organization-ext"
import type { AuditEntry } from "@/types/organization-ext"
import { autoHydrate, ensureHydrated } from "./auto-hydrate"
import { createEntityStore } from "./create-entity-store"
import { useOrgUsers } from "./index"
import { useSession } from "./session"

const auditStore = createEntityStore<AuditEntry>("audit-log", "AUD", auditSeed)

/** Audit log slice (persisted under "cm:audit-log"). */
export const useAuditLog = autoHydrate(auditStore)

const MAX_ENTRIES = 300

/**
 * Records who did what. Call from any mutation:
 *
 *   logAudit("update", "Project", "Changed status of Punggol Northshore to On Hold")
 *
 * `action` is a verb (create, update, delete, approve, export, login...), `entity` the record type.
 * The actor is the current demo role mapped to the first matching organisation user.
 */
export function logAudit(action: string, entity: string, detail = "") {
  ensureHydrated(auditStore)
  const role = useSession.getState().role
  const user = useOrgUsers.getState().items.find((u) => u.role === role && u.status === "active")
  auditStore.getState().add({
    at: new Date().toISOString(),
    actor: user?.name ?? role,
    role,
    action,
    entity,
    detail,
  })
  const { items, remove } = auditStore.getState()
  if (items.length > MAX_ENTRIES) items.slice(MAX_ENTRIES).forEach((i) => remove(i.id))
}
