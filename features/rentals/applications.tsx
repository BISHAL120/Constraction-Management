"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiFileUserLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProperties } from "@/lib/store"
import { useRentalApplications } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { ApplicationStage, RentalApplication } from "@/types/commercial-ext"
import { fmtMoney, todayISO } from "@/features/commercial/lib"
import { EmptyBlock, FInput, FNumber, FSelect, FormDialog, KanbanBoard, type KanbanColumn } from "@/features/commercial/ui"
import { Tag } from "@/features/commercial/ui"
import { TenantFormDialog } from "./tenant-list"

const COLUMNS: KanbanColumn[] = [
  { key: "application", title: "Application" }, { key: "screening", title: "Screening" },
  { key: "approved", title: "Approved" }, { key: "rejected", title: "Rejected" },
]
const schema = z.object({
  applicantName: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
  unitId: z.string().min(1, "Choose a unit"),
  monthlyRent: z.number().min(1, "Rent is required"),
  monthlyIncome: z.number().min(0),
})
type Values = z.infer<typeof schema>

/** Application -> screening -> approved (creates the lease) or rejected. */
export function Applications() {
  const { items, add, update } = useRentalApplications()
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const [open, setOpen] = useState(false)
  const [lease, setLease] = useState<RentalApplication | null>(null)
  const [deleting, setDeleting] = useState<RentalApplication | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { applicantName: "", phone: "", email: "", unitId: "", monthlyRent: 3000, monthlyIncome: 9000 } })

  const save = form.handleSubmit((v) => {
    const unit = units.find((u) => u.id === v.unitId)
    if (!unit) return
    add({ applicantName: v.applicantName, phone: v.phone, email: v.email, unitId: unit.id, unitName: unit.name, siteName: unit.siteName, monthlyRent: v.monthlyRent, monthlyIncome: v.monthlyIncome, stage: "application", creditCheck: "pending", idVerified: false, createdAt: todayISO() })
    toast.success("Application received")
    setOpen(false)
    form.reset()
  })

  const move = (a: RentalApplication, stage: string) => {
    if (stage === "approved") {
      if (a.creditCheck !== "pass" || !a.idVerified) {
        toast.error("Complete screening first", { description: "Credit check must pass and ID must be verified." })
        return
      }
      setLease(a)
      return
    }
    update(a.id, { stage: stage as ApplicationStage })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        {allow("rentals", "create") && <Button leadingIcon={RiAddLine} onClick={() => setOpen(true)}>New application</Button>}
      </div>
      {items.length === 0 ? (
        <EmptyBlock icon={RiFileUserLine} title="No applications" description="Rental applications move through screening before a lease is issued." />
      ) : (
        <KanbanBoard
          columns={COLUMNS}
          items={items}
          columnOf={(a) => a.stage}
          onMove={move}
          canMove={allow("rentals", "edit")}
          renderCard={(a) => (
            <div className="flex flex-col gap-1.5">
              <span className="text-body-medium text-text-primary">{a.applicantName}</span>
              <p className="truncate text-caption-1-medium text-text-secondary">{a.unitName}</p>
              <p className="text-caption-1-medium text-text-secondary">{fmtMoney(a.monthlyRent)}/mo · income {fmtMoney(a.monthlyIncome)}</p>
              <div className="flex flex-wrap gap-1">
                <Tag>{`credit ${a.creditCheck}`}</Tag>
                <Tag color={a.idVerified ? "lime" : "yellow"}>{a.idVerified ? "ID verified" : "ID pending"}</Tag>
              </div>
              {allow("rentals", "edit") && a.stage === "screening" && (
                <div className="flex flex-wrap gap-1">
                  <Button size="xs" variant="secondary" onClick={() => update(a.id, { creditCheck: "pass" })}>Credit pass</Button>
                  <Button size="xs" variant="ghost" onClick={() => update(a.id, { creditCheck: "fail" })}>Credit fail</Button>
                  <Button size="xs" variant="secondary" onClick={() => update(a.id, { idVerified: true })}>Verify ID</Button>
                </div>
              )}
              {allow("rentals", "delete") && <Button size="xs" variant="ghost" onClick={() => setDeleting(a)}>Delete</Button>}
            </div>
          )}
        />
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen} title="New rental application" submitLabel="Submit" onSubmit={save}>
        <FInput control={form.control} name="applicantName" label="Applicant" />
        <FInput control={form.control} name="phone" label="Phone" type="tel" />
        <FInput control={form.control} name="email" label="Email" type="email" />
        <FSelect control={form.control} name="unitId" label="Unit" options={units.filter((u) => u.status === UnitStatus.Available).map((u) => ({ value: u.id, label: u.name }))} />
        <FNumber control={form.control} name="monthlyRent" label="Proposed rent (SGD)" step={100} />
        <FNumber control={form.control} name="monthlyIncome" label="Applicant monthly income (SGD)" step={500} />
      </FormDialog>
      <TenantFormDialog isOpen={!!lease} onOpenChange={(o) => !o && setLease(null)} onCreated={() => lease && update(lease.id, { stage: "approved" })} presetUnitId={lease?.unitId} presetName={lease?.applicantName} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`application of ${deleting?.applicantName ?? ""}`} onConfirm={() => deleting && removeWithUndo(useRentalApplications, deleting.id, "Application")} />
    </div>
  )
}
