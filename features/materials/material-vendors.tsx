"use client"

import { useState } from "react"
import { z } from "zod"
import { RiAddLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useMaterialVendors } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import type { MaterialVendor } from "@/types/materials"
import { includesText } from "@/features/ops-kit/format"
import { FInput, FNumber, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Stars, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  contact: z.string().min(2, "Contact is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(6, "Phone is required"),
  categories: z.string().min(1, "Add at least one category"),
  rating: z.number().min(0).max(5),
  status: z.string().min(1),
})
type Form = z.infer<typeof schema>
const empty: Form = { name: "", contact: "", email: "", phone: "", categories: "", rating: 4, status: "active" }

export function MaterialVendorsView() {
  const ready = useReady()
  const can = useCan()
  const { items, add, update } = useMaterialVendors()
  const [deleting, setDeleting] = useState<MaterialVendor | null>(null)
  const dlg = useFormDialog(schema, empty)
  const list = useList<MaterialVendor>({
    items,
    search: (v, q) => includesText([v.name, v.contact, v.email, ...v.categories], q),
    filters: { status: (v, s) => v.status === s },
    sorters: { name: (a, b) => a.name.localeCompare(b.name), rating: (a, b) => b.rating - a.rating },
    defaultSort: "name",
  })

  function save(v: Form) {
    const data = { ...v, status: v.status as MaterialVendor["status"], categories: v.categories.split(",").map((c) => c.trim()).filter(Boolean) }
    if (dlg.editId) { update(dlg.editId, data); notifySaved("Supplier") } else { add(data); notifyCreated("Supplier") }
  }
  const Menu = ({ v }: { v: MaterialVendor }) => (
    <RowMenu label={`Actions for ${v.name}`} actions={[
      { label: "Edit", onClick: () => dlg.openEdit({ ...v, categories: v.categories.join(", ") }, v.id), hidden: !can("materials", "edit") },
      { label: v.status === "active" ? "Deactivate" : "Activate", onClick: () => update(v.id, { status: v.status === "active" ? "inactive" : "active" }), hidden: !can("materials", "edit") },
      { label: "Delete", danger: true, onClick: () => setDeleting(v), hidden: !can("materials", "delete") },
    ]} />
  )

  return (
    <Page title="Material suppliers" description="Approved suppliers used for requisitions, POs and quotations." actions={can("materials", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew()}>Add supplier</Button> : null}>
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search suppliers">
        <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "name", label: "Name" }, { value: "rating", label: "Rating" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No suppliers match" : "No suppliers yet"} action={can("materials", "create") ? { label: "Add supplier", onClick: () => dlg.openNew() } : undefined} /> : (
        <>
          <ResponsiveTable
            label="Material suppliers"
            rows={list.rows}
            rowKey={(v) => v.id}
            columns={[
              { key: "name", header: "Supplier", cell: (v) => <div><div className="text-body-medium text-text-primary">{v.name}</div><div className="text-caption-1-medium text-text-tertiary">{v.contact} · {v.email}</div></div> },
              { key: "phone", header: "Phone", cell: (v) => v.phone },
              { key: "cat", header: "Categories", cell: (v) => <div className="flex flex-wrap gap-1">{v.categories.map((c) => <Tag key={c}>{c}</Tag>)}</div> },
              { key: "rating", header: "Rating", cell: (v) => <Stars value={v.rating} /> },
              { key: "status", header: "Status", cell: (v) => <Tag tone={v.status === "active" ? "success" : "neutral"}>{v.status}</Tag> },
              { key: "a", header: "", cell: (v) => <Menu v={v} /> },
            ]}
            card={(v) => (
              <div>
                <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{v.name}</div><div className="text-caption-1-medium text-text-tertiary">{v.contact}</div></div><Menu v={v} /></div>
                <CardRow label="Phone">{v.phone}</CardRow>
                <CardRow label="Rating"><Stars value={v.rating} /></CardRow>
                <CardRow label="Status"><Tag tone={v.status === "active" ? "success" : "neutral"}>{v.status}</Tag></CardRow>
                <div className="mt-2 flex flex-wrap gap-1">{v.categories.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </div>
            )}
          />
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}
      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit supplier" : "Add supplier"} form={dlg.form} onValid={save}>
        <FInput form={dlg.form} name="name" label="Company name" wide />
        <FInput form={dlg.form} name="contact" label="Contact person" />
        <FInput form={dlg.form} name="phone" label="Phone" />
        <FInput form={dlg.form} name="email" label="Email" type="email" wide />
        <FInput form={dlg.form} name="categories" label="Categories (comma separated)" wide />
        <FNumber form={dlg.form} name="rating" label="Rating (0-5)" max={5} step={0.1} />
        <FSelect form={dlg.form} name="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.name ?? "supplier"} onConfirm={() => deleting && removeWithUndo(useMaterialVendors, deleting.id, "Supplier")} />
    </Page>
  )
}
