"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiCheckLine, RiCloseLine, RiMoneyDollarCircleLine, RiTimeLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useProjects, useVendors } from "@/lib/store"
import { useExpensesX } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { ExpenseX } from "@/types/ops-ext"
import { fmtDate, fmtMoney, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FSelect, FTextarea, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useActor, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { APPROVAL_THRESHOLD } from "./derive"

export const EXPENSE_CATEGORIES = ["Labour", "Materials", "Equipment", "Subcontractor", "Utilities", "Permits", "Other"]

const schema = z.object({
  category: z.string().min(1, "Choose a category"),
  description: z.string().min(3, "Describe the expense"),
  amount: z.number().positive("Amount must be above 0"),
  date: z.string().min(1, "Date is required"),
  siteName: z.string().min(1, "Choose a site"),
  projectName: z.string().min(1, "Choose a project"),
  vendorName: z.string().optional(),
})
type Form = z.infer<typeof schema>
const empty: Form = { category: "", description: "", amount: 0, date: todayISO(), siteName: "", projectName: "", vendorName: "" }

const decisionSchema = z.object({ note: z.string().optional() })

const statusOf = (e: ExpenseX) => e.status ?? "approved"
const tone = { approved: "success", pending: "warning", rejected: "danger" } as const

export function ExpensesView() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const { items, add, update } = useExpensesX()
  const projects = useProjects((s) => s.items)
  const vendors = useVendors((s) => s.items)
  const sites = useSiteOptions()
  const [deleting, setDeleting] = useState<ExpenseX | null>(null)
  const [deciding, setDeciding] = useState<{ e: ExpenseX; verdict: "approved" | "rejected" } | null>(null)
  const dlg = useFormDialog(schema, empty)
  const decision = useFormDialog(decisionSchema, { note: "" })
  const siteWatch = dlg.form.watch("siteName")
  const projectOpts = useMemo(() => projects.filter((p) => !siteWatch || p.siteName === siteWatch).map((p) => ({ value: p.name, label: p.name })), [projects, siteWatch])

  const list = useList<ExpenseX>({
    items,
    search: (e, q) => includesText([e.description, e.category, e.siteName, e.projectName, e.vendorName, e.id], q),
    filters: { category: (e, v) => e.category === v, site: (e, v) => e.siteName === v, status: (e, v) => statusOf(e) === v },
    sorters: { date: (a, b) => b.date.localeCompare(a.date), amount: (a, b) => b.amount - a.amount, category: (a, b) => a.category.localeCompare(b.category) },
    defaultSort: "date",
  })

  const stats = useMemo(() => {
    const counted = items.filter((e) => statusOf(e) === "approved")
    return {
      total: counted.reduce((s, e) => s + e.amount, 0),
      pending: items.filter((e) => statusOf(e) === "pending"),
      byCat: EXPENSE_CATEGORIES.map((c) => ({ c, v: counted.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v),
    }
  }, [items])

  function save(v: Form) {
    const needsApproval = v.amount >= APPROVAL_THRESHOLD
    if (dlg.editId) {
      update(dlg.editId, { ...v, status: needsApproval ? "pending" : "approved" })
      notifySaved("Expense")
    } else {
      add({ ...v, status: needsApproval ? "pending" : "approved", submittedBy: actor })
      if (needsApproval) toast.info("Sent for approval", { description: `Expenses of ${fmtMoney(APPROVAL_THRESHOLD)} or more need an approver.` })
      else notifyCreated("Expense")
    }
  }

  function decide(v: { note?: string }) {
    if (!deciding) return
    update(deciding.e.id, { status: deciding.verdict, decidedBy: actor, decisionNote: v.note })
    toast.success(`Expense ${deciding.verdict}`)
  }

  const Menu = ({ e }: { e: ExpenseX }) => (
    <div className="flex items-center gap-1">
      {statusOf(e) === "pending" && can("budget", "approve") ? (
        <>
          <Button size="small" variant="secondary" leadingIcon={RiCheckLine} onClick={() => { setDeciding({ e, verdict: "approved" }); decision.openNew() }}>Approve</Button>
          <Button size="small" variant="ghost" leadingIcon={RiCloseLine} onClick={() => { setDeciding({ e, verdict: "rejected" }); decision.openNew() }}>Reject</Button>
        </>
      ) : null}
      <RowMenu label={`Actions for ${e.description}`} actions={[
        { label: "Edit", onClick: () => dlg.openEdit({ category: e.category, description: e.description, amount: e.amount, date: e.date, siteName: e.siteName, projectName: e.projectName, vendorName: e.vendorName ?? "" }, e.id), hidden: !can("budget", "edit") },
        { label: "Delete", danger: true, onClick: () => setDeleting(e), hidden: !can("budget", "delete") },
      ]} />
    </div>
  )

  return (
    <Page title="Expenses" description={`Costs by site and project. Expenses of ${fmtMoney(APPROVAL_THRESHOLD)} or more need approval before they count.`} actions={can("budget", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew()}>Log expense</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Approved expenses" value={fmtMoney(stats.total)} icon={RiMoneyDollarCircleLine} />
          <Kpi label="Awaiting approval" value={stats.pending.length} icon={RiTimeLine} tone={stats.pending.length ? "warning" : "default"} hint={fmtMoney(stats.pending.reduce((s, e) => s + e.amount, 0))} />
          <Kpi label="Top category" value={stats.byCat[0]?.c ?? "-"} hint={stats.byCat[0] ? fmtMoney(stats.byCat[0].v) : undefined} />
          <Kpi label="Records" value={items.length} />
        </KpiGrid>
      )}
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search expenses">
        <FilterSelect label="Category" value={list.filterValues.category ?? "all"} onChange={(v) => list.setFilter("category", v)} options={opt(EXPENSE_CATEGORIES)} />
        <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
        <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={opt(["approved", "pending", "rejected"])} />
        <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "date", label: "Newest" }, { value: "amount", label: "Amount" }, { value: "category", label: "Category" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No expenses match" : "No expenses logged"} action={list.hasFilters ? { label: "Clear filters", onClick: list.clear } : can("budget", "create") ? { label: "Log expense", onClick: () => dlg.openNew() } : undefined} /> : (
        <>
          <ResponsiveTable
            label="Expenses"
            rows={list.rows}
            rowKey={(e) => e.id}
            columns={[
              { key: "d", header: "Description", cell: (e) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{e.description}</div><div className="text-caption-1-medium text-text-tertiary">{e.siteName} · {e.projectName}{e.vendorName ? ` · ${e.vendorName}` : ""}</div></div> },
              { key: "c", header: "Category", cell: (e) => <Tag>{e.category}</Tag> },
              { key: "date", header: "Date", cell: (e) => fmtDate(e.date) },
              { key: "amt", header: "Amount", cell: (e) => <span className="text-body-medium">{fmtMoney(e.amount)}</span> },
              { key: "s", header: "Status", cell: (e) => <Tag tone={tone[statusOf(e)]}>{statusOf(e)}</Tag> },
              { key: "a", header: "", cell: (e) => <Menu e={e} /> },
            ]}
            card={(e) => (
              <div>
                <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{e.description}</div><div className="text-caption-1-medium text-text-tertiary">{e.siteName}</div></div><Tag tone={tone[statusOf(e)]}>{statusOf(e)}</Tag></div>
                <CardRow label="Amount">{fmtMoney(e.amount)}</CardRow>
                <CardRow label="Category">{e.category}</CardRow>
                <CardRow label="Date">{fmtDate(e.date)}</CardRow>
                {e.decisionNote ? <CardRow label="Note">{e.decisionNote}</CardRow> : null}
                <div className="mt-2 flex justify-end"><Menu e={e} /></div>
              </div>
            )}
          />
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit expense" : "Log expense"} description={`Amounts of ${fmtMoney(APPROVAL_THRESHOLD)} or more are routed for approval.`} form={dlg.form} onValid={save}>
        <FInput form={dlg.form} name="description" label="Description" wide />
        <FSelect form={dlg.form} name="category" label="Category" options={opt(EXPENSE_CATEGORIES)} />
        <FNumber form={dlg.form} name="amount" label="Amount" money />
        <FSelect form={dlg.form} name="siteName" label="Site" options={sites} />
        <FSelect form={dlg.form} name="projectName" label="Project" options={projectOpts} />
        <FDate form={dlg.form} name="date" label="Date" />
        <FSelect form={dlg.form} name="vendorName" label="Vendor (optional)" options={vendors.map((v) => ({ value: v.name, label: v.name }))} />
      </FormDialog>
      <FormDialog isOpen={decision.isOpen} onOpenChange={decision.setOpen} title={deciding?.verdict === "approved" ? "Approve expense" : "Reject expense"} description={deciding ? `${deciding.e.description} · ${fmtMoney(deciding.e.amount)}` : undefined} form={decision.form} onValid={decide} submitLabel={deciding?.verdict === "approved" ? "Approve" : "Reject"} size="sm">
        <FTextarea form={decision.form} name="note" label="Comment (optional)" />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.description ?? "expense"} onConfirm={() => deleting && removeWithUndo(useExpensesX, deleting.id, "Expense")} />
    </Page>
  )
}
