"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiAwardLine, RiCheckLine, RiFileList3Line, RiTruckLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useMaterials, useMaterialVendors, usePurchaseOrders } from "@/lib/store"
import { useRequisitions, useRfqs, useStockMovements } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { PurchaseOrder } from "@/types/materials"
import type { Requisition, Rfq } from "@/types/ops-ext"
import { addDaysISO, fmtDate, fmtMoney, fmtNum, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { useActor, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import {
  Card, CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady, type Tone,
} from "@/features/ops-kit/ui"

const reqTone: Record<Requisition["status"], Tone> = { pending: "warning", approved: "info", rejected: "danger", ordered: "purple", received: "success" }
const poTone: Record<PurchaseOrder["status"], Tone> = { pending: "warning", approved: "info", delivered: "success", cancelled: "danger" }

const reqSchema = z.object({
  materialId: z.string().optional(),
  materialName: z.string().min(2, "Material is required"),
  unit: z.string().min(1, "Unit is required"),
  quantity: z.number().positive("Quantity must be above 0"),
  estimatedUnitPrice: z.number().min(0),
  siteName: z.string().min(1, "Choose a site"),
  neededBy: z.string().min(1, "Needed-by date is required"),
})
type ReqForm = z.infer<typeof reqSchema>
const emptyReq: ReqForm = { materialId: "", materialName: "", unit: "Pieces", quantity: 0, estimatedUnitPrice: 0, siteName: "", neededBy: addDaysISO(todayISO(), 7) }

const poSchema = z.object({
  vendorName: z.string().min(1, "Choose a vendor"),
  materialName: z.string().min(2, "Material is required"),
  quantity: z.number().positive("Quantity must be above 0"),
  unitPrice: z.number().min(0),
  siteName: z.string().min(1, "Choose a site"),
  deliveryDate: z.string().min(1, "Delivery date is required"),
})
type PoForm = z.infer<typeof poSchema>
const emptyPo: PoForm = { vendorName: "", materialName: "", quantity: 0, unitPrice: 0, siteName: "", deliveryDate: addDaysISO(todayISO(), 7) }

const rfqSchema = z.object({
  materialName: z.string().min(2, "Material is required"),
  unit: z.string().min(1),
  quantity: z.number().positive("Quantity must be above 0"),
  siteName: z.string().min(1, "Choose a site"),
  closingDate: z.string().min(1, "Closing date is required"),
  invited: z.string().min(1, "Invite at least one vendor"),
})
type RfqForm = z.infer<typeof rfqSchema>
const emptyRfq: RfqForm = { materialName: "", unit: "Pieces", quantity: 0, siteName: "", closingDate: addDaysISO(todayISO(), 7), invited: "" }

const quoteSchema = z.object({
  vendorName: z.string().min(1, "Choose a vendor"),
  unitPrice: z.number().positive("Price must be above 0"),
  leadDays: z.number().min(0),
  validUntil: z.string().min(1, "Validity is required"),
  note: z.string().optional(),
})
type QuoteForm = z.infer<typeof quoteSchema>
const emptyQuote: QuoteForm = { vendorName: "", unitPrice: 0, leadDays: 7, validUntil: addDaysISO(todayISO(), 30), note: "" }

export function OrdersView() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const sites = useSiteOptions()
  const materials = useMaterials()
  const vendors = useMaterialVendors((s) => s.items)
  const pos = usePurchaseOrders()
  const reqs = useRequisitions()
  const rfqs = useRfqs()
  const movements = useStockMovements()
  const [tab, setTab] = useState("requisitions")
  const [poSource, setPoSource] = useState<Requisition | null>(null)
  const [receiving, setReceiving] = useState<PurchaseOrder | null>(null)
  const [quoteFor, setQuoteFor] = useState<Rfq | null>(null)
  const [deletePo, setDeletePo] = useState<PurchaseOrder | null>(null)
  const [deleteReq, setDeleteReq] = useState<Requisition | null>(null)
  const [deleteRfq, setDeleteRfq] = useState<Rfq | null>(null)

  const vendorOpts = useMemo(() => vendors.map((v) => ({ value: v.name, label: v.name })), [vendors])
  const materialOpts = useMemo(() => materials.items.map((m) => ({ value: m.id, label: `${m.name} (${m.siteName})` })), [materials.items])

  const reqForm = useFormDialog(reqSchema, emptyReq)
  const poForm = useFormDialog(poSchema, emptyPo)
  const rfqForm = useFormDialog(rfqSchema, emptyRfq)
  const quoteForm = useFormDialog(quoteSchema, emptyQuote)
  const recvForm = useFormDialog(z.object({ quantity: z.number().positive("Quantity must be above 0"), date: z.string().min(1) }), { quantity: 0, date: todayISO() })

  const rl = useList<Requisition>({
    items: reqs.items,
    search: (r, q) => includesText([r.materialName, r.siteName, r.requestedBy, r.id], q),
    filters: { status: (r, v) => r.status === v, site: (r, v) => r.siteName === v },
    sorters: { date: (a, b) => b.requestDate.localeCompare(a.requestDate), needed: (a, b) => a.neededBy.localeCompare(b.neededBy), value: (a, b) => b.quantity * b.estimatedUnitPrice - a.quantity * a.estimatedUnitPrice },
    defaultSort: "date",
  })
  const pl = useList<PurchaseOrder>({
    items: pos.items,
    search: (p, q) => includesText([p.materialName, p.vendorName, p.siteName, p.id], q),
    filters: { status: (p, v) => p.status === v, vendor: (p, v) => p.vendorName === v },
    sorters: { date: (a, b) => b.orderDate.localeCompare(a.orderDate), total: (a, b) => b.total - a.total, delivery: (a, b) => a.deliveryDate.localeCompare(b.deliveryDate) },
    defaultSort: "date",
  })

  const stats = useMemo(() => ({
    pendingReq: reqs.items.filter((r) => r.status === "pending").length,
    openPo: pos.items.filter((p) => p.status === "pending" || p.status === "approved").length,
    committed: pos.items.filter((p) => p.status === "pending" || p.status === "approved").reduce((s, p) => s + p.total, 0),
    openRfq: rfqs.items.filter((r) => r.status === "open").length,
  }), [reqs.items, pos.items, rfqs.items])

  /* ---- requisition workflow ---- */
  function saveReq(v: ReqForm) {
    reqs.add({ ...v, materialId: v.materialId || undefined, requestedBy: actor, requestDate: todayISO(), status: "pending" })
    notifyCreated("Requisition")
  }
  function decideReq(r: Requisition, status: "approved" | "rejected") {
    reqs.update(r.id, { status, decidedBy: actor })
    toast.success(`Requisition ${status}`)
  }
  function createPoFromReq(v: PoForm) {
    const po = pos.add({ ...v, total: v.quantity * v.unitPrice, status: "approved", orderDate: todayISO() })
    if (poSource) reqs.update(poSource.id, { status: "ordered", poId: po.id })
    toast.success(`${po.id} issued`, { description: "Receive the goods to update stock." })
  }
  function savePo(v: PoForm) {
    if (poSource) return createPoFromReq(v)
    if (poForm.editId) {
      pos.update(poForm.editId, { ...v, total: v.quantity * v.unitPrice })
      notifySaved("Purchase order")
    } else {
      pos.add({ ...v, total: v.quantity * v.unitPrice, status: "pending", orderDate: todayISO() })
      notifyCreated("Purchase order")
    }
  }

  /* ---- goods received: status transition updates stock ---- */
  function receive(v: { quantity: number; date: string }) {
    if (!receiving) return
    const po = receiving
    const mat = materials.items.find((m) => m.siteName === po.siteName && (m.name === po.materialName || m.name.toLowerCase().startsWith(po.materialName.toLowerCase())))
    let materialId = mat?.id
    if (mat) materials.update(mat.id, { stock: mat.stock + v.quantity, lastRestocked: v.date, unitPrice: po.unitPrice })
    else {
      const created = materials.add({ name: po.materialName, category: "Other", unit: "Units", stock: v.quantity, minStock: 0, unitPrice: po.unitPrice, siteName: po.siteName, lastRestocked: v.date })
      materialId = created.id
    }
    movements.add({ materialId: materialId ?? "", materialName: mat?.name ?? po.materialName, type: "in", quantity: v.quantity, date: v.date, siteName: po.siteName, reference: `Goods received ${po.id}`, by: actor })
    pos.update(po.id, { status: "delivered", deliveryDate: v.date })
    const req = reqs.items.find((r) => r.poId === po.id)
    if (req) reqs.update(req.id, { status: "received" })
    toast.success("Goods received", { description: `${fmtNum(v.quantity)} added to stock at ${po.siteName}.` })
  }

  /* ---- RFQ ---- */
  function saveRfq(v: RfqForm) {
    rfqs.add({ materialName: v.materialName, unit: v.unit, quantity: v.quantity, siteName: v.siteName, closingDate: v.closingDate, issuedDate: todayISO(), status: "open", invited: v.invited.split(",").map((s) => s.trim()).filter(Boolean), quotes: [] })
    notifyCreated("RFQ")
  }
  function addQuote(v: QuoteForm) {
    if (!quoteFor) return
    const quotes = [...quoteFor.quotes.filter((q) => q.vendorName !== v.vendorName), v]
    rfqs.update(quoteFor.id, { quotes, invited: quoteFor.invited.includes(v.vendorName) ? quoteFor.invited : [...quoteFor.invited, v.vendorName] })
    notifySaved("Quote")
  }
  function award(r: Rfq, vendorName: string) {
    const q = r.quotes.find((x) => x.vendorName === vendorName)
    if (!q) return
    const po = pos.add({ vendorName, materialName: r.materialName, quantity: r.quantity, unitPrice: q.unitPrice, total: r.quantity * q.unitPrice, status: "approved", orderDate: todayISO(), deliveryDate: addDaysISO(todayISO(), q.leadDays), siteName: r.siteName })
    rfqs.update(r.id, { status: "awarded", awardedTo: vendorName, poId: po.id })
    toast.success(`Awarded to ${vendorName}`, { description: `${po.id} issued.` })
  }

  return (
    <Page
      title="Purchasing"
      description="Requisition, approval, purchase order and goods received, plus supplier quotations."
      actions={can("materials", "create") ? (
        <>
          <Button variant="secondary" leadingIcon={RiAddLine} onClick={() => { setPoSource(null); poForm.openNew() }}>New PO</Button>
          <Button leadingIcon={RiAddLine} onClick={() => reqForm.openNew()}>New requisition</Button>
        </>
      ) : null}
    >
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Requisitions awaiting approval" value={stats.pendingReq} icon={RiFileList3Line} tone={stats.pendingReq ? "warning" : "default"} />
          <Kpi label="Open purchase orders" value={stats.openPo} icon={RiTruckLine} />
          <Kpi label="Committed spend" value={fmtMoney(stats.committed)} hint="Open POs not yet received" />
          <Kpi label="Open RFQs" value={stats.openRfq} icon={RiAwardLine} />
        </KpiGrid>
      )}

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Purchasing views">
          <Tab id="requisitions" count={reqs.items.length}>Requisitions</Tab>
          <Tab id="pos" count={pos.items.length}>Purchase orders</Tab>
          <Tab id="rfq" count={rfqs.items.length}>Quotations (RFQ)</Tab>
        </TabList>

        <TabPanel id="requisitions" className="flex flex-col gap-4">
          <Toolbar q={rl.q} onQ={rl.setQ} placeholder="Search requisitions">
            <FilterSelect label="Status" value={rl.filterValues.status ?? "all"} onChange={(v) => rl.setFilter("status", v)} options={["pending", "approved", "rejected", "ordered", "received"].map((s) => ({ value: s, label: s }))} />
            <FilterSelect label="Site" value={rl.filterValues.site ?? "all"} onChange={(v) => rl.setFilter("site", v)} options={sites} />
            <SortSelect value={rl.sort} onChange={rl.setSort} options={[{ value: "date", label: "Newest" }, { value: "needed", label: "Needed by" }, { value: "value", label: "Value" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : rl.total === 0 ? <Empty title={rl.hasFilters ? "No requisitions match" : "No requisitions yet"} description="Site teams raise a requisition when stock runs low." action={can("materials", "create") ? { label: "New requisition", onClick: () => reqForm.openNew() } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Requisitions"
                rows={rl.rows}
                rowKey={(r) => r.id}
                columns={[
                  { key: "id", header: "Ref", cell: (r) => <span className="text-body-medium">{r.id}</span> },
                  { key: "item", header: "Material", cell: (r) => <div><div className="text-body-medium text-text-primary">{r.materialName}</div><div className="text-caption-1-medium text-text-tertiary">{r.siteName} · by {r.requestedBy}</div></div> },
                  { key: "qty", header: "Qty", cell: (r) => `${fmtNum(r.quantity)} ${r.unit}` },
                  { key: "est", header: "Estimate", cell: (r) => fmtMoney(r.quantity * r.estimatedUnitPrice) },
                  { key: "need", header: "Needed by", cell: (r) => fmtDate(r.neededBy) },
                  { key: "status", header: "Status", cell: (r) => <Tag tone={reqTone[r.status]}>{r.status}</Tag> },
                  { key: "actions", header: "", cell: (r) => <ReqActions r={r} /> },
                ]}
                card={(r) => (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><div><div className="text-body-medium text-text-primary">{r.materialName}</div><div className="text-caption-1-medium text-text-tertiary">{r.id} · {r.siteName}</div></div><Tag tone={reqTone[r.status]}>{r.status}</Tag></div>
                    <CardRow label="Quantity">{fmtNum(r.quantity)} {r.unit}</CardRow>
                    <CardRow label="Estimate">{fmtMoney(r.quantity * r.estimatedUnitPrice)}</CardRow>
                    <CardRow label="Needed by">{fmtDate(r.neededBy)}</CardRow>
                    <div className="mt-2 flex justify-end"><ReqActions r={r} /></div>
                  </div>
                )}
              />
              <Pager page={rl.page} totalPages={rl.totalPages} total={rl.total} onChange={rl.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="pos" className="flex flex-col gap-4">
          <Toolbar q={pl.q} onQ={pl.setQ} placeholder="Search purchase orders">
            <FilterSelect label="Status" value={pl.filterValues.status ?? "all"} onChange={(v) => pl.setFilter("status", v)} options={["pending", "approved", "delivered", "cancelled"].map((s) => ({ value: s, label: s }))} />
            <FilterSelect label="Vendor" value={pl.filterValues.vendor ?? "all"} onChange={(v) => pl.setFilter("vendor", v)} options={Array.from(new Set(pos.items.map((p) => p.vendorName))).map((v) => ({ value: v, label: v }))} />
            <SortSelect value={pl.sort} onChange={pl.setSort} options={[{ value: "date", label: "Newest" }, { value: "total", label: "Total" }, { value: "delivery", label: "Delivery date" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : pl.total === 0 ? <Empty title={pl.hasFilters ? "No purchase orders match" : "No purchase orders"} action={can("materials", "create") ? { label: "New PO", onClick: () => { setPoSource(null); poForm.openNew() } } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Purchase orders"
                rows={pl.rows}
                rowKey={(p) => p.id}
                columns={[
                  { key: "id", header: "PO", cell: (p) => <span className="text-body-medium">{p.id}</span> },
                  { key: "item", header: "Material", cell: (p) => <div><div className="text-body-medium text-text-primary">{p.materialName}</div><div className="text-caption-1-medium text-text-tertiary">{p.vendorName} · {p.siteName}</div></div> },
                  { key: "qty", header: "Qty", cell: (p) => `${fmtNum(p.quantity)} @ ${fmtMoney(p.unitPrice)}` },
                  { key: "total", header: "Total", cell: (p) => fmtMoney(p.total) },
                  { key: "del", header: "Delivery", cell: (p) => fmtDate(p.deliveryDate) },
                  { key: "status", header: "Status", cell: (p) => <Tag tone={poTone[p.status]}>{p.status}</Tag> },
                  { key: "actions", header: "", cell: (p) => <PoActions p={p} /> },
                ]}
                card={(p) => (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><div><div className="text-body-medium text-text-primary">{p.materialName}</div><div className="text-caption-1-medium text-text-tertiary">{p.id} · {p.vendorName}</div></div><Tag tone={poTone[p.status]}>{p.status}</Tag></div>
                    <CardRow label="Total">{fmtMoney(p.total)}</CardRow>
                    <CardRow label="Qty">{fmtNum(p.quantity)}</CardRow>
                    <CardRow label="Delivery">{fmtDate(p.deliveryDate)}</CardRow>
                    <div className="mt-2 flex justify-end"><PoActions p={p} /></div>
                  </div>
                )}
              />
              <Pager page={pl.page} totalPages={pl.totalPages} total={pl.total} onChange={pl.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="rfq" className="flex flex-col gap-4">
          <div className="flex justify-end">{can("materials", "create") ? <Button leadingIcon={RiAddLine} onClick={() => rfqForm.openNew()}>New RFQ</Button> : null}</div>
          {!ready ? <ListSkeleton rows={2} /> : rfqs.items.length === 0 ? <Empty title="No quotation requests" description="Invite vendors to quote and compare prices side by side." action={can("materials", "create") ? { label: "New RFQ", onClick: () => rfqForm.openNew() } : undefined} /> : (
            rfqs.items.map((r) => {
              const best = r.quotes.length ? Math.min(...r.quotes.map((q) => q.unitPrice)) : 0
              const fastest = r.quotes.length ? Math.min(...r.quotes.map((q) => q.leadDays)) : 0
              return (
                <Card
                  key={r.id}
                  title={<span>{r.materialName} <span className="text-body-regular text-text-tertiary">· {fmtNum(r.quantity)} {r.unit}</span></span>}
                  actions={
                    <div className="flex items-center gap-2">
                      <Tag tone={r.status === "open" ? "info" : r.status === "awarded" ? "success" : "danger"}>{r.status}</Tag>
                      <RowMenu actions={[
                        { label: "Add quote", onClick: () => { setQuoteFor(r); quoteForm.openNew() }, hidden: r.status !== "open" || !can("materials", "edit") },
                        { label: "Delete", danger: true, onClick: () => setDeleteRfq(r), hidden: !can("materials", "delete") },
                      ]} />
                    </div>
                  }
                >
                  <p className="mb-3 text-body-regular text-text-secondary">{r.id} · {r.siteName} · closes {fmtDate(r.closingDate)} · invited: {r.invited.join(", ") || "none"}</p>
                  {r.quotes.length === 0 ? <p className="text-body-regular text-text-tertiary">No quotes recorded yet.</p> : (
                    <ResponsiveTable
                      label={`Quotes for ${r.materialName}`}
                      rows={[...r.quotes].sort((a, b) => a.unitPrice - b.unitPrice)}
                      rowKey={(q) => q.vendorName}
                      columns={[
                        { key: "v", header: "Vendor", cell: (q) => <span className="text-body-medium">{q.vendorName}</span> },
                        { key: "p", header: "Unit price", cell: (q) => <span>{fmtMoney(q.unitPrice)} {q.unitPrice === best ? <Tag tone="success">Best price</Tag> : null}</span> },
                        { key: "t", header: "Total", cell: (q) => fmtMoney(q.unitPrice * r.quantity) },
                        { key: "l", header: "Lead time", cell: (q) => <span>{q.leadDays} days {q.leadDays === fastest ? <Tag tone="info">Fastest</Tag> : null}</span> },
                        { key: "u", header: "Valid until", cell: (q) => fmtDate(q.validUntil) },
                        { key: "a", header: "", cell: (q) => r.status === "open" && can("materials", "approve") ? <Button size="small" variant="secondary" onClick={() => award(r, q.vendorName)}>Award</Button> : r.awardedTo === q.vendorName ? <Tag tone="success">Awarded</Tag> : null },
                      ]}
                      card={(q) => (
                        <div>
                          <div className="mb-1 text-body-medium text-text-primary">{q.vendorName}</div>
                          <CardRow label="Unit price">{fmtMoney(q.unitPrice)} {q.unitPrice === best ? <Tag tone="success">Best</Tag> : null}</CardRow>
                          <CardRow label="Total">{fmtMoney(q.unitPrice * r.quantity)}</CardRow>
                          <CardRow label="Lead time">{q.leadDays} days</CardRow>
                          {r.status === "open" && can("materials", "approve") ? <Button className="mt-2 w-full" size="small" variant="secondary" onClick={() => award(r, q.vendorName)}>Award</Button> : null}
                        </div>
                      )}
                    />
                  )}
                </Card>
              )
            })
          )}
        </TabPanel>
      </Tabs>

      {/* requisition */}
      <FormDialog isOpen={reqForm.isOpen} onOpenChange={reqForm.setOpen} title="New requisition" form={reqForm.form} onValid={saveReq} submitLabel="Submit for approval">
        <div className="sm:col-span-2">
          <FSelect form={reqForm.form} name="materialId" label="Pick from inventory (optional)" options={materialOpts} wide />
        </div>
        <FInput form={reqForm.form} name="materialName" label="Material" wide />
        <FNumber form={reqForm.form} name="quantity" label="Quantity" />
        <FInput form={reqForm.form} name="unit" label="Unit" />
        <FNumber form={reqForm.form} name="estimatedUnitPrice" label="Estimated unit price" money />
        <FSelect form={reqForm.form} name="siteName" label="Site" options={sites} />
        <FDate form={reqForm.form} name="neededBy" label="Needed by" />
      </FormDialog>

      {/* PO (from requisition or standalone) */}
      <FormDialog isOpen={poForm.isOpen} onOpenChange={(o) => { poForm.setOpen(o); if (!o) setPoSource(null) }} title={poSource ? `Issue PO for ${poSource.id}` : poForm.editId ? "Edit purchase order" : "New purchase order"} form={poForm.form} onValid={savePo} submitLabel={poSource ? "Issue PO" : "Save"}>
        <FSelect form={poForm.form} name="vendorName" label="Vendor" options={vendorOpts} wide />
        <FInput form={poForm.form} name="materialName" label="Material" wide />
        <FNumber form={poForm.form} name="quantity" label="Quantity" />
        <FNumber form={poForm.form} name="unitPrice" label="Unit price" money />
        <FSelect form={poForm.form} name="siteName" label="Deliver to site" options={sites} />
        <FDate form={poForm.form} name="deliveryDate" label="Expected delivery" />
      </FormDialog>

      {/* goods received */}
      <FormDialog isOpen={recvForm.isOpen} onOpenChange={(o) => { recvForm.setOpen(o); if (!o) setReceiving(null) }} title="Goods received" description={receiving ? `${receiving.id} · ${receiving.materialName} from ${receiving.vendorName}` : undefined} form={recvForm.form} onValid={receive} submitLabel="Confirm receipt">
        <FNumber form={recvForm.form} name="quantity" label="Quantity received" />
        <FDate form={recvForm.form} name="date" label="Received on" />
      </FormDialog>

      {/* RFQ */}
      <FormDialog isOpen={rfqForm.isOpen} onOpenChange={rfqForm.setOpen} title="Request for quotation" form={rfqForm.form} onValid={saveRfq} submitLabel="Issue RFQ">
        <FInput form={rfqForm.form} name="materialName" label="Material" wide />
        <FNumber form={rfqForm.form} name="quantity" label="Quantity" />
        <FInput form={rfqForm.form} name="unit" label="Unit" />
        <FSelect form={rfqForm.form} name="siteName" label="Site" options={sites} />
        <FDate form={rfqForm.form} name="closingDate" label="Closing date" />
        <FInput form={rfqForm.form} name="invited" label="Invite vendors (comma separated)" wide placeholder={vendorOpts.slice(0, 2).map((v) => v.label).join(", ")} />
      </FormDialog>
      <FormDialog isOpen={quoteForm.isOpen} onOpenChange={quoteForm.setOpen} title="Record vendor quote" description={quoteFor?.materialName} form={quoteForm.form} onValid={addQuote}>
        <FSelect form={quoteForm.form} name="vendorName" label="Vendor" options={vendorOpts} wide />
        <FNumber form={quoteForm.form} name="unitPrice" label="Unit price" money />
        <FNumber form={quoteForm.form} name="leadDays" label="Lead time (days)" />
        <FDate form={quoteForm.form} name="validUntil" label="Quote valid until" />
        <FInput form={quoteForm.form} name="note" label="Note" />
      </FormDialog>

      <ConfirmDelete isOpen={!!deletePo} onOpenChange={(o) => !o && setDeletePo(null)} subject={deletePo?.id ?? "purchase order"} onConfirm={() => deletePo && removeWithUndo(usePurchaseOrders, deletePo.id, "Purchase order")} />
      <ConfirmDelete isOpen={!!deleteReq} onOpenChange={(o) => !o && setDeleteReq(null)} subject={deleteReq?.id ?? "requisition"} onConfirm={() => deleteReq && removeWithUndo(useRequisitions, deleteReq.id, "Requisition")} />
      <ConfirmDelete isOpen={!!deleteRfq} onOpenChange={(o) => !o && setDeleteRfq(null)} subject={deleteRfq?.id ?? "RFQ"} onConfirm={() => deleteRfq && removeWithUndo(useRfqs, deleteRfq.id, "RFQ")} />
    </Page>
  )

  function ReqActions({ r }: { r: Requisition }) {
    return (
      <div className="flex items-center gap-1">
        {r.status === "pending" && can("materials", "approve") ? (
          <>
            <Button size="small" variant="secondary" leadingIcon={RiCheckLine} onClick={() => decideReq(r, "approved")}>Approve</Button>
            <Button size="small" variant="ghost" onClick={() => decideReq(r, "rejected")}>Reject</Button>
          </>
        ) : null}
        {r.status === "approved" && can("materials", "create") ? (
          <Button size="small" onClick={() => { setPoSource(r); poForm.openNew({ materialName: r.materialName, quantity: r.quantity, unitPrice: r.estimatedUnitPrice, siteName: r.siteName, deliveryDate: r.neededBy }) }}>Create PO</Button>
        ) : null}
        <RowMenu actions={[{ label: "Delete", danger: true, onClick: () => setDeleteReq(r), hidden: !can("materials", "delete") }]} />
      </div>
    )
  }

  function PoActions({ p }: { p: PurchaseOrder }) {
    return (
      <div className="flex items-center gap-1">
        {p.status === "pending" && can("materials", "approve") ? <Button size="small" variant="secondary" onClick={() => { pos.update(p.id, { status: "approved" }); toast.success("PO approved") }}>Approve</Button> : null}
        {p.status === "approved" && can("materials", "edit") ? <Button size="small" onClick={() => { setReceiving(p); recvForm.openNew({ quantity: p.quantity, date: todayISO() }) }}>Receive</Button> : null}
        <RowMenu actions={[
          { label: "Edit", onClick: () => { setPoSource(null); poForm.openEdit({ vendorName: p.vendorName, materialName: p.materialName, quantity: p.quantity, unitPrice: p.unitPrice, siteName: p.siteName, deliveryDate: p.deliveryDate }, p.id) }, hidden: p.status === "delivered" || !can("materials", "edit") },
          { label: "Cancel order", onClick: () => { pos.update(p.id, { status: "cancelled" }); toast.success("PO cancelled") }, hidden: p.status === "delivered" || p.status === "cancelled" || !can("materials", "edit") },
          { label: "Delete", danger: true, onClick: () => setDeletePo(p), hidden: !can("materials", "delete") },
        ]} />
      </div>
    )
  }
}
