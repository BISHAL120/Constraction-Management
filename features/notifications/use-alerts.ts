"use client"

/**
 * Notification data layer.
 *
 *   const alerts = useDerivedAlerts()   // alerts generated from store data (read state applied)
 *   const { items, unread, markAllRead } = useNotificationFeed()  // stored + generated, newest first
 *   const unread = useUnreadCount()     // for the top bar bell badge
 *
 * Generated alerts: overdue tasks, low stock, overdue payments (client billing, vendor payables,
 * rent, installments), vendor contracts and worker certifications that expire within 30 / 60
 * days (or already have), and approvals waiting. Their read/dismissed state is persisted in
 * "cm:alert-state". Per type channel preferences and the "Show generated alerts" toggle in
 * settings are respected.
 */

import { useCallback, useMemo, useState } from "react"
import { PaymentStatus, TaskStatus } from "@/types"
import type { DerivedAlert, NotificationType } from "@/types/organization-ext"
import { useAlertState } from "@/lib/store/admin"
import {
  useApprovals,
  useBilling,
  useInstallmentPlans,
  useMaterials,
  useNotifications,
  useRentPayments,
  useTasks,
  useVendorContracts,
  useVendorPayments,
  useWorkers,
} from "@/lib/store"
import { useSettings } from "@/lib/store/settings"
import { removeWithUndo } from "@/lib/crud"

export type DerivedAlertItem = DerivedAlert & { read: boolean; source: "derived" }
export interface FeedItem {
  id: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  createdAt: string
  url?: string
  source: "stored" | "derived"
  severity?: DerivedAlert["severity"]
}

const PER_KIND = 6
const DAY = 86_400_000

const iso = (d: string) => (d.length === 10 ? `${d}T08:00:00` : d)
const byRecent = (a: DerivedAlert, b: DerivedAlert) => b.createdAt.localeCompare(a.createdAt)

export function useGeneratedAlerts(): DerivedAlert[] {
  const tasks = useTasks((s) => s.items)
  const materials = useMaterials((s) => s.items)
  const billing = useBilling((s) => s.items)
  const vendorPayments = useVendorPayments((s) => s.items)
  const rent = useRentPayments((s) => s.items)
  const installments = useInstallmentPlans((s) => s.items)
  const contracts = useVendorContracts((s) => s.items)
  const workers = useWorkers((s) => s.items)
  const approvals = useApprovals((s) => s.items)
  const [now] = useState(() => Date.now())

  return useMemo(() => {
    const out: DerivedAlert[] = []
    const take = (list: DerivedAlert[]) => out.push(...list.sort(byRecent).slice(0, PER_KIND))

    take(
      tasks
        .filter((t) => t.status !== TaskStatus.Done && new Date(t.dueDate).getTime() < now)
        .map((t) => ({
          id: `derived:task:${t.id}`,
          title: "Task overdue",
          message: `${t.title} (${t.siteName}) was due ${t.dueDate}. Assigned to ${t.assignedTo}.`,
          type: "task" as const,
          severity: "high" as const,
          createdAt: iso(t.dueDate),
          url: "/tasks",
        })),
    )
    take(
      materials
        .filter((m) => m.stock < m.minStock)
        .map((m) => ({
          id: `derived:stock:${m.id}`,
          title: "Low stock",
          message: `${m.name} at ${m.siteName}: ${m.stock} ${m.unit} left, minimum ${m.minStock}.`,
          type: "alert" as const,
          severity: "medium" as const,
          createdAt: iso(m.lastRestocked),
          url: "/materials",
        })),
    )
    take([
      ...billing
        .filter((b) => b.status === PaymentStatus.Overdue)
        .map((b) => ({
          id: `derived:bill:${b.id}`,
          title: "Invoice overdue",
          message: `${b.id} for ${b.clientName} was due ${b.dueDate}.`,
          type: "payment" as const,
          severity: "high" as const,
          createdAt: iso(b.dueDate),
          url: "/budget",
        })),
      ...vendorPayments
        .filter((p) => p.status === PaymentStatus.Overdue)
        .map((p) => ({
          id: `derived:vpay:${p.id}`,
          title: "Vendor payment overdue",
          message: `${p.invoiceNo} to ${p.vendorName} was due ${p.dueDate}.`,
          type: "payment" as const,
          severity: "high" as const,
          createdAt: iso(p.dueDate),
          url: "/vendors",
        })),
      ...rent
        .filter((r) => r.status === PaymentStatus.Overdue)
        .map((r) => ({
          id: `derived:rent:${r.id}`,
          title: "Rent overdue",
          message: `${r.tenantName} has not paid ${r.month} rent for ${r.unitName}.`,
          type: "payment" as const,
          severity: "high" as const,
          createdAt: iso(r.dueDate),
          url: "/rentals",
        })),
      ...installments
        .filter((i) => i.status === PaymentStatus.Overdue)
        .map((i) => ({
          id: `derived:inst:${i.id}`,
          title: "Installment overdue",
          message: `Booking ${i.bookingId} installment ${i.installmentNo} was due ${i.dueDate}.`,
          type: "payment" as const,
          severity: "medium" as const,
          createdAt: iso(i.dueDate),
          url: "/sales",
        })),
    ])
    take(
      contracts
        .filter((c) => c.status === "active" && new Date(c.endDate).getTime() - now < 30 * DAY)
        .map((c) => {
          const expired = new Date(c.endDate).getTime() < now
          return {
            id: `derived:contract:${c.id}`,
            title: expired ? "Contract expired" : "Contract expiring",
            message: `${c.vendorName} contract at ${c.siteName} ${expired ? "ended" : "ends"} ${c.endDate}.`,
            type: "alert" as const,
            severity: expired ? ("high" as const) : ("medium" as const),
            createdAt: iso(c.endDate),
            url: "/vendors",
          }
        }),
    )
    take(
      workers.flatMap((w) =>
        w.certifications
          .filter((c) => c.status === "active" && new Date(c.expiryDate).getTime() - now < 60 * DAY)
          .map((c) => {
            const expired = new Date(c.expiryDate).getTime() < now
            return {
              id: `derived:cert:${w.id}:${c.name}`,
              title: expired ? "Certification expired" : "Certification expiring",
              message: `${w.name}: ${c.name} ${expired ? "expired" : "expires"} ${c.expiryDate}.`,
              type: "alert" as const,
              severity: expired ? ("high" as const) : ("medium" as const),
              createdAt: iso(c.expiryDate),
              url: "/workers",
            }
          }),
      ),
    )
    take(
      approvals
        .filter((a) => a.status === "pending")
        .map((a) => ({
          id: `derived:approval:${a.id}`,
          title: "Approval needed",
          message: `${a.title} requested by ${a.requestedBy} on ${a.requestDate}.`,
          type: "approval" as const,
          severity: "medium" as const,
          createdAt: iso(a.requestDate),
          url: "/tasks",
        })),
    )
    return out
  }, [now, tasks, materials, billing, vendorPayments, rent, installments, contracts, workers, approvals])
}

/** Alerts generated from store data, with persisted read state; dismissed and disabled types are removed. */
export function useDerivedAlerts(): DerivedAlertItem[] {
  const generated = useGeneratedAlerts()
  const read = useAlertState((s) => s.read)
  const dismissed = useAlertState((s) => s.dismissed)
  const prefs = useSettings((s) => s.notificationPrefs)
  const enabled = useSettings((s) => s.preferences.showDerivedAlerts)
  return useMemo(() => {
    if (!enabled) return []
    return generated
      .filter((a) => !dismissed.includes(a.id) && prefs[a.type].inApp)
      .map((a) => ({ ...a, read: read.includes(a.id), source: "derived" as const }))
  }, [generated, read, dismissed, prefs, enabled])
}

/** Stored plus generated notifications, newest first. */
export function useNotificationFeed() {
  const stored = useNotifications((s) => s.items)
  const update = useNotifications((s) => s.update)
  const derived = useDerivedAlerts()
  const prefs = useSettings((s) => s.notificationPrefs)
  const alertState = useAlertState()

  const items = useMemo<FeedItem[]>(() => {
    const a: FeedItem[] = stored
      .filter((n) => prefs[n.type].inApp)
      .map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        createdAt: n.createdAt,
        url: n.relatedUrl,
        source: "stored" as const,
      }))
    const b: FeedItem[] = derived.map((d) => ({
      id: d.id,
      title: d.title,
      message: d.message,
      type: d.type,
      read: d.read,
      createdAt: d.createdAt,
      url: d.url,
      source: "derived" as const,
      severity: d.severity,
    }))
    return [...a, ...b].sort((x, y) => y.createdAt.localeCompare(x.createdAt))
  }, [stored, derived, prefs])

  const unread = items.filter((i) => !i.read).length

  const setRead = useCallback(
    (item: FeedItem, read: boolean) => {
      if (item.source === "stored") update(item.id, { read })
      else if (read) alertState.markRead([item.id])
      else alertState.markUnread(item.id)
    },
    [update, alertState],
  )

  const markAllRead = useCallback(() => {
    items.filter((i) => !i.read && i.source === "stored").forEach((i) => update(i.id, { read: true }))
    alertState.markRead(items.filter((i) => i.source === "derived").map((i) => i.id))
  }, [items, update, alertState])

  const remove = useCallback(
    (item: FeedItem) => {
      if (item.source === "stored") removeWithUndo(useNotifications, item.id, "Notification")
      else alertState.dismiss(item.id)
    },
    [alertState],
  )

  return { items, unread, setRead, markAllRead, remove, restoreDerived: alertState.restore }
}

/** Unread count (stored + generated) for the top bar bell. */
export function useUnreadCount() {
  return useNotificationFeed().unread
}
