"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiBankCardLine, RiFileList3Line, RiMoneyDollarCircleLine, RiTimeLine } from "@remixicon/react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useVendorPayments } from "@/lib/store"
import { useBillingX, useInvoicePayments } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import { PaymentStatus } from "@/types"
import type { BillingX, InvoicePayment } from "@/types/ops-ext"
import { fmtCompact, fmtDate, fmtMoney, includesText, todayISO, addDaysISO } from "@/features/ops-kit/format"
import { DateInput, FDate, FInput, FNumber, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { Card, CardRow, ChartTooltip, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady, type Tone } from "@/features/ops-kit/ui"
import { BUCKETS, balanceOf, bucketOf, invoiceState, paidOn, retentionOf, type InvoiceState } from "./derive"
import { InvoicePreviewModal } from "./invoice-preview"

const stateTone: Record<InvoiceState, Tone> = { paid: "success", partial: "info", overdue: "danger", pending: "warning", cancelled: "neutral" }
const METHODS = [{ value: "bank-transfer", label: "Bank transfer" }, { value: "giro", label: "GIRO" }, { value: "cheque", label: "Cheque" }, { value: "cash", label: "Cash" }]

const invSchema = z.object({
  kind: z.string().min(1),
  clientName: z.string().min(2, "Client is required"),
  siteName: z.string().min(1, "Choose a site"),
  description: z.string().min(3, "Describe the invoice"),
  issuedDate: z.string().min(1),
  dueDate: z.string().min(1, "Due date is required"),
  retentionPct: z.number().min(0).max(20),
  amount: z.number().min(0),
  contractValue: z.number().min(0),
  workDonePct: z.number().min(0).max(100),
  previouslyCertified: z.number().min(0),
}).superRefine((v, ctx) => {
  if (v.kind === "progress-claim") {
    const net = (v.contractValue * v.workDonePct) / 100 - v.previouslyCertified
    if (net <= 0) ctx.addIssue({ code: "custom", path: ["workDonePct"], message: "Work done must exceed previously certified" })
  } else if (v.amount <= 0) ctx.addIssue({ code: "custom", path: ["amount"], message: "Amount must be above 0" })
})
type InvForm = z.infer<typeof invSchema>
const emptyInv: InvForm = { kind: "invoice", clientName: "", siteName: "", description: "", issuedDate: todayISO(), dueDate: addDaysISO(todayISO(), 30), retentionPct: 5, amount: 0, contractValue: 0, workDonePct: 0, previouslyCertified: 0 }

const paySchema = z.object({ amount: z.number().positive("Amount must be above 0"), date: z.string().min(1), method: z.string().min(1), reference: z.string().optional() })

export function BillingView() {
  const ready = useReady()
  const can = useCan()
  const sites = useSiteOptions()
  const billing = useBillingX()
  const payments = useInvoicePayments()
  const vendorPays = useVendorPayments()
  const [tab, setTab] = useState("invoices")
  const [preview, setPreview] = useState<BillingX | null>(null)
  const [paying, setPaying] = useState<BillingX | null>(null)
  const [deleting, setDeleting] = useState<BillingX | null>(null)
  const [asOf, setAsOf] = useState(todayISO())
  const inv = useFormDialog(invSchema, emptyInv)
  const pay = useFormDialog(paySchema, { amount: 0, date: todayISO(), method: "bank-transfer", reference: "" })
  const kind = inv.form.watch("kind")
  const claimAmount = (inv.form.watch("contractValue") * inv.form.watch("workDonePct")) / 100 - inv.form.watch("previouslyCertified")

  const list = useList<BillingX>({
    items: billing.items,
    search: (b, q) => includesText([b.clientName, b.siteName, b.description, b.id], q),
    filters: { state: (b, v) => invoiceState(b, payments.items, asOf) === v, site: (b, v) => b.siteName === v, kind: (b, v) => (b.kind ?? "invoice") === v },
    sorters: { date: (a, b) => b.issuedDate.localeCompare(a.issuedDate), amount: (a, b) => b.amount - a.amount, due: (a, b) => a.dueDate.localeCompare(b.dueDate) },
    defaultSort: "date",
  })

  const stats = useMemo(() => {
    const live = billing.items.filter((b) => b.status !== "Cancelled")
    const billed = live.reduce((s, b) => s + b.amount, 0)
    const collected = live.reduce((s, b) => s + paidOn(payments.items, b.id), 0)
    const retention = live.reduce((s, b) => s + retentionOf(b), 0)
    const overdue = live.filter((b) => invoiceState(b, payments.items, asOf) === "overdue").reduce((s, b) => s + balanceOf(b, payments.items), 0)
    return { billed, collected, retention, overdue, outstanding: live.reduce((s, b) => s + balanceOf(b, payments.items), 0) }
  }, [billing.items, payments.items, asOf])

  /* receivables ageing */
  const receivables = useMemo(() => {
    const rows = billing.items.filter((b) => b.status !== "Cancelled").map((b) => ({ b, bal: balanceOf(b, payments.items) })).filter((r) => r.bal > 0)
    const byClient = new Map<string, number[]>()
    const totals = [0, 0, 0, 0, 0]
    rows.forEach(({ b, bal }) => {
      const arr = byClient.get(b.clientName) ?? [0, 0, 0, 0, 0]
      const i = bucketOf(b.dueDate, asOf)
      arr[i] += bal
      totals[i] += bal
      byClient.set(b.clientName, arr)
    })
    return { clients: Array.from(byClient.entries()).map(([client, v]) => ({ client, v, total: v.reduce((s, x) => s + x, 0) })), totals }
  }, [billing.items, payments.items, asOf])

  const payables = useMemo(() => {
    const rows = vendorPays.items.filter((p) => p.status !== PaymentStatus.Paid && p.status !== PaymentStatus.Cancelled)
    const totals = [0, 0, 0, 0, 0]
    rows.forEach((p) => { totals[bucketOf(p.dueDate, asOf)] += p.amount })
    return { rows: [...rows].sort((a, b) => a.dueDate.localeCompare(b.dueDate)), totals }
  }, [vendorPays.items, asOf])

  function saveInvoice(v: InvForm) {
    const claim = v.kind === "progress-claim"
    const amount = claim ? Math.round((v.contractValue * v.workDonePct) / 100 - v.previouslyCertified) : v.amount
    const claimNo = claim ? billing.items.filter((b) => b.kind === "progress-claim" && b.siteName === v.siteName).length + 1 : undefined
    const data = { clientName: v.clientName, siteName: v.siteName, description: v.description, amount, issuedDate: v.issuedDate, dueDate: v.dueDate, retentionPct: v.retentionPct, kind: v.kind as "invoice" | "progress-claim", ...(claim ? { claimNo, contractValue: v.contractValue, workDonePct: v.workDonePct, previouslyCertified: v.previouslyCertified } : {}) }
    if (inv.editId) { billing.update(inv.editId, data); notifySaved("Invoice") } else { billing.add({ ...data, status: PaymentStatus.Pending }); notifyCreated(claim ? "Progress claim" : "Invoice") }
  }

  function recordPayment(v: { amount: number; date: string; method: string; reference?: string }) {
    if (!paying) return
    const bal = balanceOf(paying, payments.items)
    if (v.amount > bal + 0.01) { toast.error("Payment exceeds balance", { description: `Outstanding is ${fmtMoney(bal)}.` }); return }
    payments.add({ invoiceId: paying.id, amount: v.amount, date: v.date, method: v.method as InvoicePayment["method"], reference: v.reference })
    const remaining = bal - v.amount
    billing.update(paying.id, { status: remaining <= 0.01 ? PaymentStatus.Paid : PaymentStatus.Partial })
    toast.success(remaining <= 0.01 ? "Invoice fully paid" : "Partial payment recorded", { description: remaining > 0.01 ? `${fmtMoney(remaining)} still outstanding.` : undefined })
  }

  const Menu = ({ b }: { b: BillingX }) => {
    const st = invoiceState(b, payments.items, asOf)
    return (
      <div className="flex items-center gap-1">
        {st !== "paid" && st !== "cancelled" && can("budget", "edit") ? <Button size="small" variant="secondary" onClick={() => { setPaying(b); pay.openNew({ amount: balanceOf(b, payments.items) }) }}>Record payment</Button> : null}
        <RowMenu label={`Actions for ${b.id}`} actions={[
          { label: "Preview / print", onClick: () => setPreview(b) },
          { label: "Edit", onClick: () => inv.openEdit({ kind: b.kind ?? "invoice", clientName: b.clientName, siteName: b.siteName, description: b.description, issuedDate: b.issuedDate, dueDate: b.dueDate, retentionPct: b.retentionPct ?? 0, amount: b.amount, contractValue: b.contractValue ?? 0, workDonePct: b.workDonePct ?? 0, previouslyCertified: b.previouslyCertified ?? 0 }, b.id), hidden: !can("budget", "edit") },
          { label: "Cancel invoice", onClick: () => { billing.update(b.id, { status: PaymentStatus.Cancelled }); toast.success("Invoice cancelled") }, hidden: st === "paid" || st === "cancelled" || !can("budget", "edit") },
          { label: "Delete", danger: true, onClick: () => setDeleting(b), hidden: !can("budget", "delete") },
        ]} />
      </div>
    )
  }

  const ageingChart = BUCKETS.map((name, i) => ({ name, Receivables: receivables.totals[i], Payables: payables.totals[i] }))

  return (
    <Page title="Billing" description="Client invoices, progress claims, payments and ageing." actions={can("budget", "create") ? <Button leadingIcon={RiAddLine} onClick={() => inv.openNew()}>New invoice / claim</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Billed" value={fmtMoney(stats.billed)} icon={RiFileList3Line} />
          <Kpi label="Collected" value={fmtMoney(stats.collected)} icon={RiMoneyDollarCircleLine} hint={`${stats.billed ? Math.round((stats.collected / stats.billed) * 100) : 0}% of billed`} />
          <Kpi label="Overdue" value={fmtMoney(stats.overdue)} icon={RiTimeLine} tone={stats.overdue ? "danger" : "default"} />
          <Kpi label="Retention held" value={fmtMoney(stats.retention)} icon={RiBankCardLine} />
        </KpiGrid>
      )}

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Billing views">
          <Tab id="invoices" count={billing.items.length}>Invoices and claims</Tab>
          <Tab id="payments" count={payments.items.length}>Payments</Tab>
          <Tab id="ageing">Ageing</Tab>
        </TabList>

        <TabPanel id="invoices" className="flex flex-col gap-4">
          <Toolbar q={list.q} onQ={list.setQ} placeholder="Search invoices">
            <FilterSelect label="Status" value={list.filterValues.state ?? "all"} onChange={(v) => list.setFilter("state", v)} options={opt(["paid", "partial", "pending", "overdue", "cancelled"])} />
            <FilterSelect label="Type" value={list.filterValues.kind ?? "all"} onChange={(v) => list.setFilter("kind", v)} options={[{ value: "invoice", label: "Invoice" }, { value: "progress-claim", label: "Progress claim" }]} />
            <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
            <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "date", label: "Newest" }, { value: "amount", label: "Amount" }, { value: "due", label: "Due date" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No invoices match" : "No invoices yet"} action={can("budget", "create") ? { label: "New invoice", onClick: () => inv.openNew() } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Invoices"
                rows={list.rows}
                rowKey={(b) => b.id}
                columns={[
                  { key: "id", header: "Invoice", cell: (b) => <div><div className="text-body-medium text-text-primary">{b.id}{b.kind === "progress-claim" ? ` · Claim ${b.claimNo ?? 1}` : ""}</div><div className="text-caption-1-medium text-text-tertiary">{b.clientName}</div></div> },
                  { key: "site", header: "Site", cell: (b) => b.siteName },
                  { key: "amt", header: "Amount", cell: (b) => fmtMoney(b.amount) },
                  { key: "bal", header: "Balance", cell: (b) => fmtMoney(balanceOf(b, payments.items)) },
                  { key: "due", header: "Due", cell: (b) => fmtDate(b.dueDate) },
                  { key: "st", header: "Status", cell: (b) => { const s = invoiceState(b, payments.items, asOf); return <Tag tone={stateTone[s]}>{s}</Tag> } },
                  { key: "a", header: "", cell: (b) => <Menu b={b} /> },
                ]}
                card={(b) => { const s = invoiceState(b, payments.items, asOf); return (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{b.id}</div><div className="text-caption-1-medium text-text-tertiary">{b.clientName}</div></div><Tag tone={stateTone[s]}>{s}</Tag></div>
                    <CardRow label="Amount">{fmtMoney(b.amount)}</CardRow>
                    <CardRow label="Balance">{fmtMoney(balanceOf(b, payments.items))}</CardRow>
                    <CardRow label="Due">{fmtDate(b.dueDate)}</CardRow>
                    <div className="mt-2 flex justify-end"><Menu b={b} /></div>
                  </div>
                ) }}
              />
              <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="payments" className="flex flex-col gap-4">
          {payments.items.length === 0 ? <Empty title="No payments recorded" description="Record a payment against an invoice. Partial payments are supported." /> : (
            <ResponsiveTable
              label="Payments received"
              rows={[...payments.items].sort((a, b) => b.date.localeCompare(a.date))}
              rowKey={(p) => p.id}
              columns={[
                { key: "d", header: "Date", cell: (p) => fmtDate(p.date) },
                { key: "i", header: "Invoice", cell: (p) => <span className="text-body-medium">{p.invoiceId}</span> },
                { key: "c", header: "Client", cell: (p) => billing.items.find((b) => b.id === p.invoiceId)?.clientName ?? "-" },
                { key: "m", header: "Method", cell: (p) => METHODS.find((m) => m.value === p.method)?.label },
                { key: "r", header: "Reference", cell: (p) => p.reference || "-" },
                { key: "a", header: "Amount", cell: (p) => <span className="text-body-medium">{fmtMoney(p.amount)}</span> },
                { key: "x", header: "", cell: (p) => can("budget", "delete") ? <RowMenu actions={[{ label: "Delete payment", danger: true, onClick: () => { removeWithUndo(useInvoicePayments, p.id, "Payment"); const b = billing.items.find((x) => x.id === p.invoiceId); if (b) billing.update(b.id, { status: PaymentStatus.Partial }) } }]} /> : null },
              ]}
              card={(p) => (<div><div className="flex justify-between"><span className="text-body-medium text-text-primary">{p.invoiceId}</span><span className="text-body-medium">{fmtMoney(p.amount)}</span></div><CardRow label="Date">{fmtDate(p.date)}</CardRow><CardRow label="Method">{METHODS.find((m) => m.value === p.method)?.label}</CardRow></div>)}
            />
          )}
        </TabPanel>

        <TabPanel id="ageing" className="flex flex-col gap-4">
          <div className="max-w-xs"><DateInput label="Ageing as of" value={asOf} onChange={(v) => v && setAsOf(v)} /></div>
          <Card title="Outstanding by age">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageingChart} margin={{ left: 0, right: 8, top: 8 }}>
                  <CartesianGrid stroke="var(--color-chart-track)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-text-tertiary)" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 12, fill: "var(--color-text-tertiary)" }} axisLine={false} tickLine={false} width={56} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-chart-track)", opacity: 0.4 }} />
                  <Bar dataKey="Receivables" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Payables" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="Accounts receivable">
            {receivables.clients.length === 0 ? <Empty title="Nothing outstanding" /> : (
              <ResponsiveTable
                label="Receivables ageing"
                rows={[...receivables.clients, { client: "Total", v: receivables.totals, total: receivables.totals.reduce((s, x) => s + x, 0) }]}
                rowKey={(r) => r.client}
                columns={[
                  { key: "c", header: "Client", cell: (r) => <span className="text-body-medium">{r.client}</span> },
                  ...BUCKETS.map((bk, i) => ({ key: bk, header: bk === "Current" ? "Current" : `${bk} days`, cell: (r: { v: number[] }) => (r.v[i] ? fmtMoney(r.v[i]) : "-") })),
                  { key: "t", header: "Total", cell: (r) => <span className="text-body-medium">{fmtMoney(r.total)}</span> },
                ]}
                card={(r) => (<div><div className="mb-1 text-body-medium text-text-primary">{r.client}</div>{BUCKETS.map((bk, i) => <CardRow key={bk} label={bk}>{r.v[i] ? fmtMoney(r.v[i]) : "-"}</CardRow>)}<CardRow label="Total">{fmtMoney(r.total)}</CardRow></div>)}
              />
            )}
          </Card>
          <Card title="Accounts payable">
            {payables.rows.length === 0 ? <Empty title="No unpaid vendor invoices" /> : (
              <ResponsiveTable
                label="Payables"
                rows={payables.rows}
                rowKey={(p) => p.id}
                columns={[
                  { key: "v", header: "Vendor", cell: (p) => <span className="text-body-medium">{p.vendorName}</span> },
                  { key: "n", header: "Invoice", cell: (p) => p.invoiceNo },
                  { key: "d", header: "Due", cell: (p) => fmtDate(p.dueDate) },
                  { key: "b", header: "Age", cell: (p) => <Tag tone={bucketOf(p.dueDate, asOf) === 0 ? "success" : "danger"}>{BUCKETS[bucketOf(p.dueDate, asOf)]}</Tag> },
                  { key: "a", header: "Amount", cell: (p) => fmtMoney(p.amount) },
                  { key: "x", header: "", cell: (p) => can("budget", "edit") ? <Button size="small" variant="secondary" onClick={() => { vendorPays.update(p.id, { status: PaymentStatus.Paid, paidDate: todayISO() }); toast.success("Vendor invoice marked paid") }}>Mark paid</Button> : null },
                ]}
                card={(p) => (<div><div className="mb-1 text-body-medium text-text-primary">{p.vendorName}</div><CardRow label="Invoice">{p.invoiceNo}</CardRow><CardRow label="Due">{fmtDate(p.dueDate)}</CardRow><CardRow label="Amount">{fmtMoney(p.amount)}</CardRow>{can("budget", "edit") ? <Button className="mt-2 w-full" size="small" variant="secondary" onClick={() => vendorPays.update(p.id, { status: PaymentStatus.Paid, paidDate: todayISO() })}>Mark paid</Button> : null}</div>)}
              />
            )}
          </Card>
        </TabPanel>
      </Tabs>

      <FormDialog isOpen={inv.isOpen} onOpenChange={inv.setOpen} title={inv.editId ? "Edit invoice" : "New invoice or claim"} size="lg" form={inv.form} onValid={saveInvoice}>
        <FSelect form={inv.form} name="kind" label="Type" options={[{ value: "invoice", label: "Invoice" }, { value: "progress-claim", label: "Progress claim (interim certificate)" }]} wide />
        <FInput form={inv.form} name="clientName" label="Client" />
        <FSelect form={inv.form} name="siteName" label="Site" options={sites} />
        <FInput form={inv.form} name="description" label="Description" wide />
        {kind === "progress-claim" ? (
          <>
            <FNumber form={inv.form} name="contractValue" label="Contract value" money />
            <FNumber form={inv.form} name="workDonePct" label="Work done to date (%)" max={100} />
            <FNumber form={inv.form} name="previouslyCertified" label="Previously certified" money />
            <div className="flex flex-col justify-end rounded-xl bg-background-secondary-default p-3"><span className="text-caption-1-medium text-text-tertiary">This claim</span><span className="text-headline-medium text-text-primary">{fmtMoney(Math.max(0, claimAmount || 0))}</span></div>
          </>
        ) : <FNumber form={inv.form} name="amount" label="Amount" money />}
        <FNumber form={inv.form} name="retentionPct" label="Retention (%)" max={20} />
        <FDate form={inv.form} name="issuedDate" label="Issue date" />
        <FDate form={inv.form} name="dueDate" label="Due date" />
      </FormDialog>

      <FormDialog isOpen={pay.isOpen} onOpenChange={pay.setOpen} title="Record payment" description={paying ? `${paying.id} · balance ${fmtMoney(balanceOf(paying, payments.items))}` : undefined} form={pay.form} onValid={recordPayment} submitLabel="Record payment">
        <FNumber form={pay.form} name="amount" label="Amount received" money />
        <FDate form={pay.form} name="date" label="Date received" />
        <FSelect form={pay.form} name="method" label="Method" options={METHODS} />
        <FInput form={pay.form} name="reference" label="Reference" />
      </FormDialog>

      <InvoicePreviewModal b={preview} payments={payments.items} onClose={() => setPreview(null)} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.id ?? "invoice"} onConfirm={() => deleting && removeWithUndo(useBillingX, deleting.id, "Invoice")} />
    </Page>
  )
}
