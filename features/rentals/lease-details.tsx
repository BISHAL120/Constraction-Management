"use client"

import { StatusBadge } from "@/features/shared/status-badge"
import type { LeaseAgreement } from "@/types/rentals"

interface LeaseDetailsProps {
  leases: LeaseAgreement[]
}

export function LeaseDetails({ leases }: LeaseDetailsProps) {
  return (
    <div className="space-y-4">
      {leases.map((lease) => (
        <div key={lease.id} className="rounded-xl border p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium">{lease.tenantName}</h3>
              <p className="text-xs text-muted-foreground">{lease.unitName}</p>
            </div>
            <StatusBadge label={lease.status} variant={lease.status === "active" ? "success" : "neutral"} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">Start:</span> <span className="font-medium">{lease.startDate}</span></div>
            <div><span className="text-muted-foreground">End:</span> <span className="font-medium">{lease.endDate}</span></div>
            <div><span className="text-muted-foreground">Monthly Rent:</span> <span className="font-medium">${lease.monthlyRent.toLocaleString()}</span></div>
            <div><span className="text-muted-foreground">Deposit:</span> <span className="font-medium">${lease.depositAmount.toLocaleString()}</span></div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{lease.terms}</p>
        </div>
      ))}
    </div>
  )
}
