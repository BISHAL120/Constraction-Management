"use client"

import { MapPin, HardHat, Users, Package, DollarSign, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"

const actions = [
  { label: "Add Site", icon: MapPin, onClick: () => {} },
  { label: "New Project", icon: HardHat, onClick: () => {} },
  { label: "Add Worker", icon: Users, onClick: () => {} },
  { label: "Order Material", icon: Package, onClick: () => {} },
  { label: "Record Expense", icon: DollarSign, onClick: () => {} },
  { label: "Generate Report", icon: FileText, onClick: () => {} },
]

export function QuickActions() {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Quick Actions</h3>
      <div className="grid grid-cols-3 gap-2">
        {actions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            className="flex h-auto flex-col gap-1.5 py-3"
            onClick={action.onClick}
          >
            <action.icon className="size-5" />
            <span className="text-xs font-normal">{action.label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
