"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { addDays, format, parseISO } from "date-fns"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiCalendarCheckLine, RiCheckLine, RiCloseLine, RiDeleteBin6Line } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, removeWithUndo } from "@/lib/crud"
import { useWorkers } from "@/lib/store"
import { useAttendance, useLeaves } from "@/lib/store/core"
import { useCan, useSession } from "@/lib/store/session"
import { AreaF, FormGrid, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { daysBetween, fmtDate, todayISO } from "@/features/core-kit/format"
import { useListState } from "@/features/core-kit/use-list"
import { Card, Empty, FilterSelect, Kpi, KpiGrid, Pager, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { LeaveRequest, LeaveStatus, LeaveType } from "@/types/core-ext"

const TYPES: LeaveType[] = ["Annual", "Sick", "Unpaid", "Emergency"]
const COLOR: Record<LeaveStatus, ChipColor> = { Pending: "yellow", Approved: "lime", Rejected: "rose" }

function workdays(start: string, end: string) {
  const out: string[] = []
  const n = daysBetween(start, end)
  for (let i = 0; i <= n; i++) {
    const d = addDays(parseISO(start), i)
    if (d.getDay() !== 0) out.push(format(d, "yyyy-MM-dd"))
  }
  return out
}

const schema = z
  .object({
    workerId: z.string().min(1, "Select a worker"),
    type: z.string().min(1),
    startDate: z.string().min(1, "Pick a start date"),
    endDate: z.string().min(1, "Pick an end date"),
    reason: z.string().trim().min(3, "Add a reason"),
  })
  .refine((v) => v.endDate >= v.startDate, { path: ["endDate"], message: "End must be on or after the start" })
type Values = z.infer<typeof schema>

function LeaveForm({ workerId, close }: { workerId?: string; close: () => void }) {
  const { items: workers } = useWorkers()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { workerId: workerId ?? "", type: "Annual", startDate: todayISO(), endDate: todayISO(), reason: "" },
  })
  const submit = form.handleSubmit((v) => {
    useLeaves.getState().add({ ...v, type: v.type as LeaveType, days: workdays(v.startDate, v.endDate).length, status: "Pending" })
    notifyCreated("Leave request")
    close()
  })
  return (
    <FormShell title="Request leave" submitLabel="Submit request" onSubmit={submit} close={close}>
      {workerId ? null : <SelF control={form.control} name="workerId" label="Worker" options={workers.map((w) => ({ value: w.id, label: w.name }))} />}
      <FormGrid>
        <SelF control={form.control} name="type" label="Type" options={toOptions(TYPES)} />
        <span className="hidden sm:block" />
        <TextF control={form.control} name="startDate" label="From" type="date" />
        <TextF control={form.control} name="endDate" label="To" type="date" />
      </FormGrid>
      <AreaF control={form.control} name="reason" label="Reason" rows={2} />
    </FormShell>
  )
}

export function LeaveBoard({ workerId }: { workerId?: string }) {
  const allow = useCan()
  const role = useSession((s) => s.role)
  const { items } = useLeaves()
  const { items: workers } = useWorkers()
  const [status, setStatus] = useState("all")
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<LeaveRequest | null>(null)
  const name = (id: string) => workers.find((w) => w.id === id)?.name ?? id

  const scoped = useMemo(() => items.filter((l) => (!workerId || l.workerId === workerId) && (status === "all" || l.status === status)), [items, workerId, status])
  const list = useListState(scoped, {
    searchText: (l) => `${name(l.workerId)} ${l.type} ${l.reason}`,
    defaultSort: "new",
    pageSize: 6,
    sorters: { new: (a, b) => b.startDate.localeCompare(a.startDate) },
  })

  const decide = (l: LeaveRequest, approve: boolean) => {
    useLeaves.getState().update(l.id, { status: approve ? "Approved" : "Rejected", decidedBy: role })
    if (approve) {
      const st = useAttendance.getState()
      workdays(l.startDate, l.endDate).forEach((date) => {
        const rec = st.items.find((r) => r.workerId === l.workerId && r.date === date)
        if (rec) st.update(rec.id, { status: "leave", clockIn: undefined, clockOut: undefined, overtimeHours: 0 })
        else st.add({ workerId: l.workerId, date, status: "leave", overtimeHours: 0 })
      })
    }
    toast(`Leave ${approve ? "approved" : "rejected"} for ${name(l.workerId)}`, { status: "success" })
  }

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Pending" value={scoped.filter((l) => l.status === "Pending").length} icon={RiCalendarCheckLine} />
        <Kpi label="Approved" value={scoped.filter((l) => l.status === "Approved").length} />
        <Kpi label="Rejected" value={scoped.filter((l) => l.status === "Rejected").length} />
        <Kpi label="Days approved" value={scoped.filter((l) => l.status === "Approved").reduce((s, l) => s + l.days, 0)} />
      </KpiGrid>
      <SectionCard
        title="Leave requests"
        action={
          <div className="flex items-center gap-2">
            <FilterSelect label="Status" value={status} onChange={setStatus} options={(["Pending", "Approved", "Rejected"] as const).map((v) => ({ value: v, label: v }))} />
            {allow("workers", "create") ? <Button size="small" leadingIcon={RiAddLine} onClick={() => setOpen(true)}>Request leave</Button> : null}
          </div>
        }
      >
        {list.pageItems.length === 0 ? (
          <Empty icon={RiCalendarCheckLine} title="No leave requests" description="Requests appear here for approval." />
        ) : (
          <div className="flex flex-col gap-3">
            {list.pageItems.map((l) => (
              <Card key={l.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-body-medium text-text-primary">{workerId ? l.type : `${name(l.workerId)} - ${l.type}`}</span>
                    <span className="text-caption-1-medium text-text-secondary">{fmtDate(l.startDate)} to {fmtDate(l.endDate)} ({l.days} working day{l.days === 1 ? "" : "s"})</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Pill color={COLOR[l.status]}>{l.status}</Pill>
                    <RowActions label="Leave actions" actions={[{ label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: l.status === "Approved" || !allow("workers", "delete"), onSelect: () => setDeleting(l) }]} />
                  </div>
                </div>
                <p className="text-body-regular text-text-primary">{l.reason}</p>
                {l.decidedBy ? <p className="text-caption-1-medium text-text-secondary">Decided by {l.decidedBy}</p> : null}
                {l.status === "Pending" && allow("workers", "approve") ? (
                  <div className="flex gap-2">
                    <Button size="small" variant="secondary" leadingIcon={RiCloseLine} onClick={() => decide(l, false)}>Reject</Button>
                    <Button size="small" leadingIcon={RiCheckLine} onClick={() => decide(l, true)}>Approve</Button>
                  </div>
                ) : null}
              </Card>
            ))}
            <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
          </div>
        )}
      </SectionCard>
      <FormDialog isOpen={open} onOpenChange={setOpen}>
        {(close) => <LeaveForm workerId={workerId} close={close} />}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject="this leave request"
        onConfirm={() => {
          if (deleting) removeWithUndo(useLeaves, deleting.id, "Leave request")
          setDeleting(null)
        }}
      />
    </div>
  )
}
