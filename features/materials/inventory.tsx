"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiArrowLeftRightLine, RiBox3Line, RiAlarmWarningLine, RiMoneyDollarCircleLine, RiStackLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { toast } from "@/components/base/toast/toast"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useMaterials } from "@/lib/store"
import { useStockMovements } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { Material } from "@/types/materials"
import type { MovementType } from "@/types/ops-ext"
import { fmtDate, fmtMoney, fmtNum, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useActor, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import {
  CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ProgressBarLite,
  ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady,
} from "@/features/ops-kit/ui"

const CATEGORIES = ["Cement", "Steel", "Blocks", "Plumbing", "Electrical", "Tiles", "Aggregates", "Painting", "Timber", "Other"]

const materialSchema = z.object({
  name: z.string().min(2, "Name is required"),
  category: z.string().min(1, "Choose a category"),
  unit: z.string().min(1, "Unit is required"),
  stock: z.number().min(0),
  minStock: z.number().min(0),
  unitPrice: z.number().min(0),
  siteName: z.string().min(1, "Choose a site"),
})
type MaterialForm = z.infer<typeof materialSchema>
const emptyMaterial: MaterialForm = { name: "", category: "", unit: "Pieces", stock: 0, minStock: 0, unitPrice: 0, siteName: "" }

const adjustSchema = z.object({
  type: z.string().min(1),
  quantity: z.number().positive("Quantity must be above 0"),
  toSite: z.string().optional(),
  reference: z.string().optional(),
  note: z.string().optional(),
  date: z.string().min(1, "Date is required"),
})
type AdjustForm = z.infer<typeof adjustSchema>
const emptyAdjust: AdjustForm = { type: "in", quantity: 0, toSite: "", reference: "", note: "", date: todayISO() }

const MOVE_OPTS = [
  { value: "in", label: "Stock in (receipt)" },
  { value: "out", label: "Stock out (issue)" },
  { value: "wastage", label: "Wastage" },
  { value: "transfer", label: "Transfer to site" },
  { value: "adjustment", label: "Set stock count (adjustment)" },
]
const moveTone = { in: "success", out: "info", transfer: "purple", wastage: "danger", adjustment: "warning" } as const

export const stockLevel = (m: Material) => (m.stock <= 0 ? "out" : m.stock <= m.minStock ? "low" : "ok")

export function StockTag({ m }: { m: Material }) {
  const l = stockLevel(m)
  return <Tag tone={l === "ok" ? "success" : l === "low" ? "warning" : "danger"}>{l === "ok" ? "In stock" : l === "low" ? "Low stock" : "Out of stock"}</Tag>
}

export function InventoryView() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const { items, add, update } = useMaterials()
  const movements = useStockMovements()
  const sites = useSiteOptions()
  const [tab, setTab] = useState("items")
  const [deleting, setDeleting] = useState<Material | null>(null)
  const [adjusting, setAdjusting] = useState<Material | null>(null)

  const mat = useFormDialog(materialSchema, emptyMaterial)
  const adj = useFormDialog(adjustSchema, emptyAdjust)

  const list = useList<Material>({
    items,
    search: (m, q) => includesText([m.name, m.category, m.siteName, m.id], q),
    filters: {
      category: (m, v) => m.category === v,
      site: (m, v) => m.siteName === v,
      level: (m, v) => stockLevel(m) === v,
    },
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      stock: (a, b) => a.stock / (a.minStock || 1) - b.stock / (b.minStock || 1),
      value: (a, b) => b.stock * b.unitPrice - a.stock * a.unitPrice,
      restocked: (a, b) => b.lastRestocked.localeCompare(a.lastRestocked),
    },
    defaultSort: "name",
  })

  const mlist = useList({
    items: movements.items,
    search: (m, q) => includesText([m.materialName, m.siteName, m.reference, m.note, m.by], q),
    filters: { type: (m, v) => m.type === v },
    sorters: { date: (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id) },
    defaultSort: "date",
    pageSize: 10,
  })

  const stats = useMemo(() => ({
    count: items.length,
    value: items.reduce((s, m) => s + m.stock * m.unitPrice, 0),
    low: items.filter((m) => stockLevel(m) !== "ok").length,
    moves: movements.items.length,
  }), [items, movements.items])

  const categories = useMemo(() => opt(Array.from(new Set([...CATEGORIES, ...items.map((m) => m.category)]))), [items])

  function saveMaterial(v: MaterialForm) {
    if (mat.editId) {
      update(mat.editId, v)
      notifySaved("Material")
    } else {
      const created = add({ ...v, lastRestocked: todayISO() })
      if (v.stock > 0) movements.add({ materialId: created.id, materialName: created.name, type: "in", quantity: v.stock, date: todayISO(), siteName: v.siteName, reference: "Opening balance", by: actor })
      notifyCreated("Material")
    }
  }

  function applyAdjustment(v: AdjustForm) {
    if (!adjusting) return
    const type = v.type as MovementType
    let delta = type === "in" ? v.quantity : type === "adjustment" ? v.quantity - adjusting.stock : -v.quantity
    if (type !== "in" && type !== "adjustment" && adjusting.stock + delta < 0) {
      toast.error("Not enough stock", { description: `Only ${fmtNum(adjusting.stock)} ${adjusting.unit} available.` })
      return
    }
    if (type === "transfer") {
      if (!v.toSite || v.toSite === adjusting.siteName) {
        toast.error("Choose a different destination site")
        return
      }
      const dest = items.find((m) => m.name === adjusting.name && m.siteName === v.toSite)
      if (dest) update(dest.id, { stock: dest.stock + v.quantity, lastRestocked: v.date })
      else add({ ...adjusting, siteName: v.toSite, stock: v.quantity, lastRestocked: v.date })
    }
    if (type === "adjustment") delta = v.quantity - adjusting.stock
    update(adjusting.id, { stock: adjusting.stock + delta, ...(type === "in" ? { lastRestocked: v.date } : {}) })
    movements.add({ materialId: adjusting.id, materialName: adjusting.name, type, quantity: delta, date: v.date, siteName: adjusting.siteName, toSite: type === "transfer" ? v.toSite : undefined, reference: v.reference, note: v.note, by: actor })
    toast.success("Stock updated", { description: `${adjusting.name}: ${delta >= 0 ? "+" : ""}${fmtNum(delta)} ${adjusting.unit}` })
  }

  const openAdjust = (m: Material) => {
    setAdjusting(m)
    adj.openNew()
  }

  return (
    <Page
      title="Inventory"
      description="Stock items, reorder points and the movements ledger."
      actions={can("materials", "create") ? <Button leadingIcon={RiAddLine} onClick={() => mat.openNew()}>Add item</Button> : null}
    >
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Items tracked" value={stats.count} icon={RiBox3Line} />
          <Kpi label="Stock value" value={fmtMoney(stats.value)} icon={RiMoneyDollarCircleLine} />
          <Kpi label="At or below reorder point" value={stats.low} icon={RiAlarmWarningLine} tone={stats.low ? "danger" : "default"} hint="Raise a requisition from Orders" />
          <Kpi label="Ledger entries" value={stats.moves} icon={RiStackLine} />
        </KpiGrid>
      )}

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Inventory views">
          <Tab id="items" count={items.length}>Items</Tab>
          <Tab id="ledger" count={movements.items.length}>Movements ledger</Tab>
        </TabList>

        <TabPanel id="items" className="flex flex-col gap-4">
          <Toolbar q={list.q} onQ={list.setQ} placeholder="Search items, category, site">
            <FilterSelect label="Category" value={list.filterValues.category ?? "all"} onChange={(v) => list.setFilter("category", v)} options={categories} />
            <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
            <FilterSelect label="Stock" value={list.filterValues.level ?? "all"} onChange={(v) => list.setFilter("level", v)} options={[{ value: "ok", label: "In stock" }, { value: "low", label: "Low" }, { value: "out", label: "Out" }]} />
            <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "name", label: "Name" }, { value: "stock", label: "Lowest cover" }, { value: "value", label: "Highest value" }, { value: "restocked", label: "Last restocked" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : list.total === 0 ? (
            <Empty title={list.hasFilters ? "No items match your filters" : "No inventory yet"} description={list.hasFilters ? "Try clearing the filters." : "Add your first material to start tracking stock."} action={list.hasFilters ? { label: "Clear filters", onClick: list.clear } : can("materials", "create") ? { label: "Add item", onClick: () => mat.openNew() } : undefined} />
          ) : (
            <>
              <ResponsiveTable
                label="Inventory items"
                rows={list.rows}
                rowKey={(m) => m.id}
                columns={[
                  { key: "name", header: "Item", cell: (m) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{m.name}</div><div className="text-caption-1-medium text-text-tertiary">{m.category} · {m.siteName}</div></div> },
                  { key: "stock", header: "Stock", cell: (m) => <div className="w-40"><div className="mb-1 text-body-regular">{fmtNum(m.stock)} {m.unit} <span className="text-text-tertiary">/ min {fmtNum(m.minStock)}</span></div><ProgressBarLite value={(m.stock / Math.max(m.minStock * 3, 1)) * 100} tone={stockLevel(m) === "ok" ? "ok" : stockLevel(m) === "low" ? "warn" : "bad"} /></div> },
                  { key: "level", header: "Status", cell: (m) => <StockTag m={m} /> },
                  { key: "price", header: "Unit price", cell: (m) => fmtMoney(m.unitPrice) },
                  { key: "value", header: "Value", cell: (m) => fmtMoney(m.stock * m.unitPrice) },
                  { key: "restocked", header: "Restocked", cell: (m) => fmtDate(m.lastRestocked) },
                  { key: "actions", header: "", cell: (m) => <ItemMenu m={m} /> },
                ]}
                card={(m) => (
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="min-w-0"><div className="text-body-medium text-text-primary">{m.name}</div><div className="text-caption-1-medium text-text-tertiary">{m.category} · {m.siteName}</div></div>
                      <ItemMenu m={m} />
                    </div>
                    <ProgressBarLite value={(m.stock / Math.max(m.minStock * 3, 1)) * 100} tone={stockLevel(m) === "ok" ? "ok" : stockLevel(m) === "low" ? "warn" : "bad"} />
                    <CardRow label="Stock">{fmtNum(m.stock)} {m.unit} (min {fmtNum(m.minStock)})</CardRow>
                    <CardRow label="Status"><StockTag m={m} /></CardRow>
                    <CardRow label="Value">{fmtMoney(m.stock * m.unitPrice)}</CardRow>
                  </div>
                )}
              />
              <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="ledger" className="flex flex-col gap-4">
          <Toolbar q={mlist.q} onQ={mlist.setQ} placeholder="Search ledger">
            <FilterSelect label="Type" value={mlist.filterValues.type ?? "all"} onChange={(v) => mlist.setFilter("type", v)} options={MOVE_OPTS.map((o) => ({ value: o.value, label: o.label }))} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : mlist.total === 0 ? <Empty title="No movements recorded" icon={RiArrowLeftRightLine} description="Stock adjustments and goods received appear here." /> : (
            <>
              <ResponsiveTable
                label="Stock movements"
                rows={mlist.rows}
                rowKey={(m) => m.id}
                columns={[
                  { key: "date", header: "Date", cell: (m) => fmtDate(m.date) },
                  { key: "item", header: "Item", cell: (m) => <span className="text-body-medium">{m.materialName}</span> },
                  { key: "type", header: "Type", cell: (m) => <Tag tone={moveTone[m.type]}>{m.type}</Tag> },
                  { key: "qty", header: "Quantity", cell: (m) => <span className={m.quantity < 0 ? "text-text-error-primary" : ""}>{m.quantity > 0 ? "+" : ""}{fmtNum(m.quantity)}</span> },
                  { key: "site", header: "Site", cell: (m) => m.type === "transfer" ? `${m.siteName} → ${m.toSite}` : m.siteName },
                  { key: "ref", header: "Reference", cell: (m) => m.reference || m.note || "-" },
                  { key: "by", header: "By", cell: (m) => m.by },
                ]}
                card={(m) => (
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2"><span className="text-body-medium text-text-primary">{m.materialName}</span><Tag tone={moveTone[m.type]}>{m.type}</Tag></div>
                    <CardRow label="Quantity">{m.quantity > 0 ? "+" : ""}{fmtNum(m.quantity)}</CardRow>
                    <CardRow label="Date">{fmtDate(m.date)}</CardRow>
                    <CardRow label="Site">{m.type === "transfer" ? `${m.siteName} → ${m.toSite}` : m.siteName}</CardRow>
                    <CardRow label="By">{m.by}</CardRow>
                  </div>
                )}
              />
              <Pager page={mlist.page} totalPages={mlist.totalPages} total={mlist.total} onChange={mlist.setPage} />
            </>
          )}
        </TabPanel>
      </Tabs>

      <FormDialog isOpen={mat.isOpen} onOpenChange={mat.setOpen} title={mat.editId ? "Edit item" : "Add item"} form={mat.form} onValid={saveMaterial} submitLabel={mat.editId ? "Save changes" : "Add item"}>
        <FInput form={mat.form} name="name" label="Name" wide />
        <FSelect form={mat.form} name="category" label="Category" options={categories} />
        <FInput form={mat.form} name="unit" label="Unit" placeholder="Bags, Tonnes..." />
        <FNumber form={mat.form} name="stock" label="Current stock" />
        <FNumber form={mat.form} name="minStock" label="Reorder point" />
        <FNumber form={mat.form} name="unitPrice" label="Unit price" money />
        <FSelect form={mat.form} name="siteName" label="Site" options={sites} />
      </FormDialog>

      <FormDialog isOpen={adj.isOpen} onOpenChange={adj.setOpen} title="Adjust stock" description={adjusting ? `${adjusting.name} · ${fmtNum(adjusting.stock)} ${adjusting.unit} on hand` : undefined} form={adj.form} onValid={applyAdjustment} submitLabel="Post movement">
        <FSelect form={adj.form} name="type" label="Movement" options={MOVE_OPTS} />
        <FNumber form={adj.form} name="quantity" label={adj.form.watch("type") === "adjustment" ? "Counted quantity" : "Quantity"} min={0} />
        {adj.form.watch("type") === "transfer" ? <FSelect form={adj.form} name="toSite" label="Destination site" options={sites.filter((s) => s.value !== adjusting?.siteName)} wide /> : null}
        <FDate form={adj.form} name="date" label="Date" />
        <FInput form={adj.form} name="reference" label="Reference" placeholder="DO / issue slip no." />
        <FInput form={adj.form} name="note" label="Note" wide />
      </FormDialog>

      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.name ?? "item"} onConfirm={() => deleting && removeWithUndo(useMaterials, deleting.id, "Material")} />
    </Page>
  )

  function ItemMenu({ m }: { m: Material }) {
    return (
      <RowMenu
        label={`Actions for ${m.name}`}
        actions={[
          { label: "Adjust stock", onClick: () => openAdjust(m), hidden: !can("materials", "edit") },
          { label: "Edit", onClick: () => mat.openEdit({ name: m.name, category: m.category, unit: m.unit, stock: m.stock, minStock: m.minStock, unitPrice: m.unitPrice, siteName: m.siteName }, m.id), hidden: !can("materials", "edit") },
          { label: "Delete", danger: true, onClick: () => setDeleting(m), hidden: !can("materials", "delete") },
        ]}
      />
    )
  }
}
