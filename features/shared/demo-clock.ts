"use client"

import { useMemo } from "react"
import { startOfDay } from "date-fns"
import { useBilling, useExpenses, useNotifications, useTasks } from "@/lib/store"

/**
 * The demo's "today". Seed data is dated in the past, so "overdue" and "due soon" are measured against the
 * latest date found in the data instead of the real clock. Forms that stamp a date should default to this.
 */
export function useDemoToday(): Date {
  const expenses = useExpenses((s) => s.items)
  const billing = useBilling((s) => s.items)
  const notifications = useNotifications((s) => s.items)
  const tasks = useTasks((s) => s.items)

  return useMemo(() => {
    let max = 0
    const take = (iso?: string) => {
      if (!iso) return
      const t = new Date(iso).getTime()
      if (Number.isFinite(t) && t > max) max = t
    }
    expenses.forEach((e) => take(e.date))
    billing.forEach((b) => take(b.issuedDate))
    notifications.forEach((n) => take(n.createdAt))
    tasks.forEach((t) => take(t.createdDate))
    return startOfDay(max ? new Date(max) : new Date())
  }, [expenses, billing, notifications, tasks])
}
