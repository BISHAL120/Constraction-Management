"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiCheckLine, RiFileTextLine, RiMoneyDollarCircleLine, RiTimeLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useVendorContracts, useVendors } from "@/lib/store"
import { useContractLifecycles } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { ContractLifecycle, ContractStage } from "@/types/ops-ext"
import type { VendorContract } from "@/types/vendors"
import { addDaysISO, fmtDate, fmtMoney, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ProgressBarLite, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady, type Tone } from "@/features/ops-kit/ui"

const STAGES: ContractStage[] = ["draft", "signed", "active", "closed"]
const stageTone: Record<ContractStage, Tone> = { draft: "neutral", signed: "info", active: "success", closed: "purple" }
const NEXT: Partial<Record<ContractStage, { to: ContractStage; label: string }>> = {
  draft: { to: "signed", label: "Mark signed" },
  signed: { to: "active", label: "Activate" },
  active: { to: "closed", label: "Close out" },
}

const schema = z.object({
  vendorName: z.string().min(1, "Choose a vendor"),
  siteName: z.string().min(1, "Choose a site"),
  projectName: z.string().min(2, "Project is required"),
  value: z.number().positive("Value must be above 0"),
  retentionPct: z.number().min(0).max(20),
  startDate: z.string().min(1),
  endDate: z.string().min(1, "End date is required"),
  description: z.string().min(3, "Describe the scope"),
}).refine((v) => v.endDate >= v.startDate, { path: ["endDate"], message: "End must be after start" })
type Form = z.infer<typeof schema>
const empty: Form = { vendorName: "", siteName: "", projectName: "", value: 0, retentionPct: 5, startDate: todayISO(), endDate: addDaysISO(todayISO(), 180), description: "" }

const msSchema = z.object({ label: z.string().min(2, "Label is required"), dueDate: z.string().min(1), amount: z.number().positive("Amount must be above 0") })

export const lifecycleFor = (c: VendorContract, items: ContractLifecycle[]): ContractLifecycle =>
  items.find((l) => l.id === c.id) ?? { id: c.id, stage: c.status === "active" ? "active" : "closed", retentionPct: 0, schedule: [] }

export function ContractsView({ vendorName }: { vendorName?: string } = {}) {
  const ready = useReady()
  const can = useCan()
  const sites = useSiteOptions()
  const contracts = useVendorContracts()
  const lifecycles = useContractLifecycles()
  const vendors = useVendors((s) => s.items)
  const [deleting, setDeleting] = useState<VendorContract | null>(null)
  const [scheduleFor, setScheduleFor] = useState<string | null>(null)
  const dlg = useFormDialog(schema, { ...empty, vendorName: vendorName ?? "" })
  const ms = useFormDialog(msSchema, { label: "", dueDate: addDaysISO(todayISO(), 30), amount: 0 })
  const rows = useMemo(() => contracts.items.filter((c) => !vendorName || c.vendorName === vendorName), [contracts.items, vendorName])
  const stageOf = (c: VendorContract) => lifecycleFor(c, lifecycles.items).stage

  const list = useList<VendorContract>({
    items: rows,
    search: (c, q) => includesText([c.vendorName, c.siteName, c.projectName, c.description, c.id], q),
    filters: { stage: (c, v) => stageOf(c) === v, site: (c, v) => c.siteName === v },
    sorters: { end: (a, b) => a.endDate.localeCompare(b.endDate), value: (a, b) => b.value - a.value, start: (a, b) => b.startDate.localeCompare(a.startDate) },
    defaultSort: "start",
  })

  const stats = useMemo(() => {
    const all = rows.map((c) => ({ c, l: lifecycleFor(c, lifecycles.items) }))
    const sched = all.flatMap((x) => x.l.schedule)
    return {
      active: all.filter((x) => x.l.stage === "active").length,
      value: all.filter((x) => x.l.stage !== "closed").reduce((s, x) => s + x.c.value, 0),
      paid: sched.filter((m) => m.paid).reduce((s, m) => s + m.amount, 0),
      due: sched.filter((m) => !m.paid && m.dueDate <= addDaysISO(todayISO(), 30)).reduce((s, m) => s + m.amount, 0),
    }
  }, [rows, lifecycles.items])

  function save(v: Form) {
    const { retentionPct, ...rest } = v
    if (dlg.editId) {
      contracts.update(dlg.editId, rest)
      lifecycles.update(dlg.editId, { retentionPct })
      notifySaved("Contract")
      return
    }
    const c = contracts.add({ ...rest, status: "active" })
    const first = Math.round(v.value * 0.3)
    lifecycles.add({ id: c.id, stage: "draft", retentionPct, schedule: [
      { id: `${c.id}-m1`, label: "Mobilisation (30%)", dueDate: addDaysISO(v.startDate, 14), amount: first, paid: false },
      { id: `${c.id}-m2`, label: "Completion and retention", dueDate: v.endDate, amount: v.value - first, paid: false },
    ] })
    notifyCreated("Contract")
  }

  function advance(c: VendorContract) {
    const l = lifecycleFor(c, lifecycles.items)
    const next = NEXT[l.stage]
    if (!next) return
    if (next.to === "closed" && l.schedule.some((m) => !m.paid)) toast.info("Closing with unpaid milestones", { description: "Settle or remove them from the schedule when ready." })
    const patch = { stage: next.to, ...(next.to === "signed" ? { signedDate: todayISO() } : {}) }
    if (lifecycles.items.some((x) => x.id === c.id)) lifecycles.update(c.id, patch)
    else lifecycles.add({ ...l, ...patch })
    contracts.update(c.id, { status: next.to === "closed" ? "completed" : "active" })
    toast.success(`Contract ${next.to}`)
  }

  const scheduleContract = rows.find((c) => c.id === scheduleFor)
  const scheduleLife = scheduleContract ? lifecycleFor(scheduleContract, lifecycles.items) : null
  const setSchedule = (schedule: ContractLifecycle["schedule"]) => {
    if (!scheduleContract || !scheduleLife) return
    if (lifecycles.items.some((x) => x.id === scheduleContract.id)) lifecycles.update(scheduleContract.id, { schedule })
    else lifecycles.add({ ...scheduleLife, schedule })
  }

  const Menu = ({ c }: { c: VendorContract }) => {
    const l = lifecycleFor(c, lifecycles.items)
    const next = NEXT[l.stage]
    return (
      <div className="flex items-center gap-1">
        {next && can("vendors", "edit") ? <Button size="small" variant="secondary" onClick={() => advance(c)}>{next.label}</Button> : null}
        <RowMenu label={`Actions for ${c.id}`} actions={[
          { label: "Payment schedule", onClick: () => setScheduleFor(c.id) },
          { label: "Edit", onClick: () => dlg.openEdit({ vendorName: c.vendorName, siteName: c.siteName, projectName: c.projectName, value: c.value, retentionPct: l.retentionPct, startDate: c.startDate, endDate: c.endDate, description: c.description }, c.id), hidden: !can("vendors", "edit") },
          { label: "Delete", danger: true, onClick: () => setDeleting(c), hidden: !can("vendors", "delete") },
        ]} />
      </div>
    )
  }

  return (
    <Page title={vendorName ? "Contracts" : "Vendor contracts"} description="Draft, signed, active and closed, each with a payment schedule and retention." actions={can("vendors", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew({ vendorName: vendorName ?? "" })}>New contract</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Active contracts" value={stats.active} icon={RiFileTextLine} />
          <Kpi label="Open contract value" value={fmtMoney(stats.value)} icon={RiMoneyDollarCircleLine} />
          <Kpi label="Paid to date" value={fmtMoney(stats.paid)} icon={RiCheckLine} />
          <Kpi label="Due in 30 days" value={fmtMoney(stats.due)} icon={RiTimeLine} />
        </KpiGrid>
      )}
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search contracts">
        <FilterSelect label="Stage" value={list.filterValues.stage ?? "all"} onChange={(v) => list.setFilter("stage", v)} options={opt(STAGES)} />
        <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
        <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "start", label: "Newest" }, { value: "end", label: "End date" }, { value: "value", label: "Value" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No contracts match" : "No contracts yet"} action={can("vendors", "create") ? { label: "New contract", onClick: () => dlg.openNew({ vendorName: vendorName ?? "" }) } : undefined} /> : (
        <>
          <ResponsiveTable
            label="Contracts"
            rows={list.rows}
            rowKey={(c) => c.id}
            columns={[
              { key: "id", header: "Contract", cell: (c) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{c.projectName}</div><div className="text-caption-1-medium text-text-tertiary">{c.id} · {c.vendorName}</div></div> },
              { key: "site", header: "Site", cell: (c) => c.siteName },
              { key: "val", header: "Value", cell: (c) => fmtMoney(c.value) },
              { key: "prog", header: "Paid", cell: (c) => { const l = lifecycleFor(c, lifecycles.items); const paid = l.schedule.filter((m) => m.paid).reduce((s, m) => s + m.amount, 0); return <div className="w-28"><ProgressBarLite value={c.value ? (paid / c.value) * 100 : 0} /><span className="text-caption-1-medium text-text-tertiary">{fmtMoney(paid)}</span></div> } },
              { key: "term", header: "Term", cell: (c) => `${fmtDate(c.startDate)} - ${fmtDate(c.endDate)}` },
              { key: "stage", header: "Stage", cell: (c) => <Tag tone={stageTone[stageOf(c)]}>{stageOf(c)}</Tag> },
              { key: "a", header: "", cell: (c) => <Menu c={c} /> },
            ]}
            card={(c) => (
              <div>
                <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{c.projectName}</div><div className="text-caption-1-medium text-text-tertiary">{c.id} · {c.vendorName}</div></div><Tag tone={stageTone[stageOf(c)]}>{stageOf(c)}</Tag></div>
                <CardRow label="Value">{fmtMoney(c.value)}</CardRow>
                <CardRow label="Site">{c.siteName}</CardRow>
                <CardRow label="Ends">{fmtDate(c.endDate)}</CardRow>
                <div className="mt-2 flex justify-end"><Menu c={c} /></div>
              </div>
            )}
          />
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit contract" : "New contract"} description={dlg.editId ? undefined : "Starts as a draft with a default 30/70 payment schedule."} size="lg" form={dlg.form} onValid={save}>
        <FSelect form={dlg.form} name="vendorName" label="Vendor" options={vendors.filter((v) => v.status === "active").map((v) => ({ value: v.name, label: v.name }))} />
        <FSelect form={dlg.form} name="siteName" label="Site" options={sites} />
        <FInput form={dlg.form} name="projectName" label="Project / package" wide />
        <FNumber form={dlg.form} name="value" label="Contract value" money />
        <FNumber form={dlg.form} name="retentionPct" label="Retention (%)" max={20} />
        <FDate form={dlg.form} name="startDate" label="Start" />
        <FDate form={dlg.form} name="endDate" label="End" />
        <FInput form={dlg.form} name="description" label="Scope" wide />
      </FormDialog>

      <Modal isOpen={!!scheduleFor} onOpenChange={(o) => !o && setScheduleFor(null)} size="lg">
        {({ close }) => (
          <>
            <ModalHeader title="Payment schedule" description={scheduleContract ? `${scheduleContract.id} · ${scheduleContract.vendorName} · retention ${scheduleLife?.retentionPct ?? 0}%` : undefined} />
            <ModalBody>
              {scheduleLife && scheduleLife.schedule.length === 0 ? <Empty title="No milestones" description="Add the first payment milestone." /> : (
                <ul className="flex flex-col divide-y divide-separator-border">
                  {scheduleLife?.schedule.map((m) => (
                    <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div><div className="text-body-medium text-text-primary">{m.label}</div><div className="text-caption-1-medium text-text-tertiary">Due {fmtDate(m.dueDate)} · retention {fmtMoney(Math.round(m.amount * ((scheduleLife.retentionPct ?? 0) / 100)))}</div></div>
                      <div className="flex items-center gap-2">
                        <span className="text-body-medium">{fmtMoney(m.amount)}</span>
                        {can("vendors", "edit") ? <Button size="small" variant={m.paid ? "ghost" : "secondary"} onClick={() => setSchedule(scheduleLife.schedule.map((x) => (x.id === m.id ? { ...x, paid: !x.paid } : x)))}>{m.paid ? "Paid (undo)" : "Mark paid"}</Button> : m.paid ? <Tag tone="success">Paid</Tag> : null}
                        {can("vendors", "edit") ? <Button size="small" variant="ghost" onClick={() => setSchedule(scheduleLife.schedule.filter((x) => x.id !== m.id))}>Remove</Button> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={close}>Close</Button>
              {can("vendors", "edit") ? <Button leadingIcon={RiAddLine} onClick={() => ms.openNew()}>Add milestone</Button> : null}
            </ModalFooter>
          </>
        )}
      </Modal>
      <FormDialog isOpen={ms.isOpen} onOpenChange={ms.setOpen} size="sm" title="Add milestone" form={ms.form} onValid={(v) => scheduleLife && setSchedule([...scheduleLife.schedule, { id: `${scheduleContract?.id}-m${Date.now()}`, paid: false, ...v }])}>
        <FInput form={ms.form} name="label" label="Label" wide />
        <FNumber form={ms.form} name="amount" label="Amount" money />
        <FDate form={ms.form} name="dueDate" label="Due date" />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.id ?? "contract"} onConfirm={() => deleting && removeWithUndo(useVendorContracts, deleting.id, "Contract")} />
    </Page>
  )
}
