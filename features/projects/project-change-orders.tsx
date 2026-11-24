"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { addDays, format, parseISO } from "date-fns"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiCheckLine, RiCloseLine, RiDeleteBin6Line, RiEditLine, RiFileEditLine, RiSendPlaneLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useProjects } from "@/lib/store"
import { useChangeOrders } from "@/lib/store/core"
import { useCan, useSession } from "@/lib/store/session"
import { AreaF, FormGrid, NumF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, fmtMoney, todayISO } from "@/features/core-kit/format"
import { Card, Empty, Kpi, KpiGrid, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { ChangeOrder, ChangeOrderStatus } from "@/types/core-ext"

const COLOR: Record<ChangeOrderStatus, ChipColor> = { Draft: "neutral", Submitted: "yellow", Approved: "lime", Rejected: "rose" }

const schema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  description: z.string().trim().min(3, "Describe the change"),
  requestedBy: z.string().trim().min(2, "Enter the requester"),
  priceImpact: z.number(),
  scheduleImpactDays: z.number().min(0),
  submit: z.boolean(),
})
type Values = z.infer<typeof schema>

function CoForm({ projectId, co, close }: { projectId: string; co?: ChangeOrder; close: () => void }) {
  const { add, update } = useChangeOrders()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      title: co?.title ?? "",
      description: co?.description ?? "",
      requestedBy: co?.requestedBy ?? "",
      priceImpact: co?.priceImpact ?? 0,
      scheduleImpactDays: co?.scheduleImpactDays ?? 0,
      submit: false,
    },
  })
  const save = (submitNow: boolean) =>
    form.handleSubmit((v) => {
      const { submit: _s, ...rest } = v
      void _s
      const status: ChangeOrderStatus = submitNow ? "Submitted" : (co?.status ?? "Draft")
      if (co) {
        update(co.id, { ...rest, status })
        notifySaved("Change order")
      } else {
        add({ ...rest, projectId, date: todayISO(), status })
        notifyCreated("Change order")
      }
      close()
    })()
  return (
    <FormShell
      title={co ? "Edit change order" : "New change order"}
      description="Price impact is added to the project budget once approved."
      submitLabel="Save draft"
      onSubmit={() => void save(false)}
      close={close}
    >
      <TextF control={form.control} name="title" label="Title" />
      <AreaF control={form.control} name="description" label="Description" />
      <FormGrid>
        <TextF control={form.control} name="requestedBy" label="Requested by" />
        <NumF control={form.control} name="priceImpact" label="Price impact (SGD)" min={-100000000} currency hint="Negative for savings" />
        <NumF control={form.control} name="scheduleImpactDays" label="Schedule impact (days)" />
      </FormGrid>
      <div>
        <Button type="button" variant="secondary" size="small" leadingIcon={RiSendPlaneLine} onClick={() => void save(true)}>
          Save and submit for approval
        </Button>
      </div>
    </FormShell>
  )
}

export function ProjectChangeOrders({ projectId }: { projectId: string }) {
  const allow = useCan()
  const role = useSession((s) => s.role)
  const { items, update } = useChangeOrders()
  const project = useProjects((s) => s.items.find((p) => p.id === projectId))
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<ChangeOrder | undefined>()
  const [deleting, setDeleting] = useState<ChangeOrder | null>(null)
  const own = useMemo(() => items.filter((c) => c.projectId === projectId).sort((a, b) => b.date.localeCompare(a.date)), [items, projectId])
  if (!project) return null

  const approved = own.filter((c) => c.status === "Approved")
  const pending = own.filter((c) => c.status === "Submitted")

  const decide = (co: ChangeOrder, approve: boolean) => {
    update(co.id, { status: approve ? "Approved" : "Rejected", decidedBy: role, decidedAt: todayISO() })
    if (approve) {
      useProjects.getState().update(project.id, {
        budget: project.budget + co.priceImpact,
        expectedEndDate: co.scheduleImpactDays
          ? format(addDays(parseISO(project.expectedEndDate), co.scheduleImpactDays), "yyyy-MM-dd")
          : project.expectedEndDate,
      })
      toast(`Approved. Budget is now ${fmtMoney(project.budget + co.priceImpact)}`, { status: "success" })
    } else {
      toast("Change order rejected", { status: "success" })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Current budget" value={fmtMoney(project.budget)} />
        <Kpi label="Approved changes" value={fmtMoney(approved.reduce((s, c) => s + c.priceImpact, 0))} hint={`${approved.length} approved`} />
        <Kpi label="Pending approval" value={fmtMoney(pending.reduce((s, c) => s + c.priceImpact, 0))} hint={`${pending.length} waiting`} />
        <Kpi label="Schedule added" value={`${approved.reduce((s, c) => s + c.scheduleImpactDays, 0)} days`} />
      </KpiGrid>
      <SectionCard
        title="Change orders"
        action={
          allow("projects", "create") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>New change order</Button>
          ) : null
        }
      >
        {own.length === 0 ? (
          <Empty icon={RiFileEditLine} title="No change orders" description="Request a variation to adjust budget and schedule." />
        ) : (
          <div className="flex flex-col gap-3">
            {own.map((c) => (
              <Card key={c.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-body-medium text-text-primary">{c.id} - {c.title}</span>
                    <span className="text-caption-1-medium text-text-secondary">By {c.requestedBy} on {fmtDate(c.date)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Pill color={COLOR[c.status]}>{c.status}</Pill>
                    <RowActions
                      label="Change order actions"
                      actions={[
                        { label: "Edit", icon: RiEditLine, hidden: !allow("projects", "edit") || c.status === "Approved", onSelect: () => { setEditing(c); setOpen(true) } },
                        { label: "Submit for approval", icon: RiSendPlaneLine, hidden: c.status !== "Draft" || !allow("projects", "edit"), onSelect: () => update(c.id, { status: "Submitted" }) },
                        { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: c.status === "Approved" || !allow("projects", "delete"), onSelect: () => setDeleting(c) },
                      ]}
                    />
                  </div>
                </div>
                <p className="text-body-regular text-text-primary">{c.description}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="text-body-medium tabular-nums">{c.priceImpact >= 0 ? "+" : ""}{fmtMoney(c.priceImpact)}</span>
                  <span className="text-caption-1-medium text-text-secondary">{c.scheduleImpactDays} schedule days</span>
                  {c.decidedBy ? <span className="text-caption-1-medium text-text-secondary">Decided by {c.decidedBy} on {fmtDate(c.decidedAt)}</span> : null}
                  {c.status === "Submitted" && allow("projects", "approve") ? (
                    <span className="ms-auto flex gap-2">
                      <Button size="small" variant="secondary" leadingIcon={RiCloseLine} onClick={() => decide(c, false)}>Reject</Button>
                      <Button size="small" leadingIcon={RiCheckLine} onClick={() => decide(c, true)}>Approve</Button>
                    </span>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        )}
      </SectionCard>
      <FormDialog isOpen={open} onOpenChange={setOpen} size="lg">
        {(close) => <CoForm projectId={projectId} co={editing} close={close} />}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `change order ${deleting.id}` : "change order"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useChangeOrders, deleting.id, "Change order")
          setDeleting(null)
        }}
      />
    </div>
  )
}
