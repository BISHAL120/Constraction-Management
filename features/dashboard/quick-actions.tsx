"use client"

import { useState, type ComponentType } from "react"
import { useRouter } from "next/navigation"
import {
  RiBox3Line,
  RiFileChartLine,
  RiMapPin2Line,
  RiMoneyDollarCircleLine,
  RiToolsLine,
  RiUserAddLine,
} from "@remixicon/react"
import { useCan } from "@/lib/store/session"
import { DashCard } from "./dash-card"
import { AddSiteDialog, AddWorkerDialog, OrderMaterialDialog, RecordExpenseDialog } from "./quick-create-dialogs"

type Dialog = "site" | "worker" | "material" | "expense" | null

interface Action {
  label: string
  icon: ComponentType<{ className?: string }>
  allowed: boolean
  run: () => void
}

export function QuickActions() {
  const router = useRouter()
  const allow = useCan()
  const [open, setOpen] = useState<Dialog>(null)

  const actions: Action[] = [
    { label: "Add site", icon: RiMapPin2Line, allowed: allow("sites", "create"), run: () => setOpen("site") },
    { label: "New project", icon: RiToolsLine, allowed: allow("projects", "create"), run: () => router.push("/projects/new") },
    { label: "Add worker", icon: RiUserAddLine, allowed: allow("workers", "create"), run: () => setOpen("worker") },
    { label: "Order material", icon: RiBox3Line, allowed: allow("materials", "create"), run: () => setOpen("material") },
    { label: "Record expense", icon: RiMoneyDollarCircleLine, allowed: allow("budget", "create"), run: () => setOpen("expense") },
    { label: "Generate report", icon: RiFileChartLine, allowed: allow("reports", "view"), run: () => router.push("/reports") },
  ]
  const visible = actions.filter((a) => a.allowed)
  if (visible.length === 0) return null

  const close = (o: boolean) => !o && setOpen(null)

  return (
    <DashCard title="Quick actions">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {visible.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={a.run}
            className="flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-border-button-default bg-background-primary-default p-3 outline-none transition-colors hover:border-border-button-hover hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <a.icon className="size-5 text-foreground-icon-secondary" />
            <span className="text-center text-body-2-medium text-text-primary">{a.label}</span>
          </button>
        ))}
      </div>
      <AddSiteDialog isOpen={open === "site"} onOpenChange={close} />
      <AddWorkerDialog isOpen={open === "worker"} onOpenChange={close} />
      <OrderMaterialDialog isOpen={open === "material"} onOpenChange={close} />
      <RecordExpenseDialog isOpen={open === "expense"} onOpenChange={close} />
    </DashCard>
  )
}
