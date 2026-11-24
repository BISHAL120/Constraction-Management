"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiGroupLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useLeases, useProperties, useTenants } from "@/lib/store"
import { useDeposits } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { Tenant } from "@/types/rentals"
import { fmtDate, fmtMoney, initials, todayISO, addMonthsISO } from "@/features/commercial/lib"
import {
  EmptyBlock, FDate, FInput, FNumber, FSelect, FormDialog, ListSkeleton, Pager, ResponsiveList, SelectBox, Tag, Toolbar, useMounted, usePaged,
} from "@/features/commercial/ui"
import { Avatar } from "@/components/base/avatar/avatar"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
  unitId: z.string().min(1, "Choose a unit"),
  leaseStart: z.string().min(1, "Start date required"),
  leaseEnd: z.string().min(1, "End date required"),
  monthlyRent: z.number().min(1, "Rent is required"),
  securityDeposit: z.number().min(0),
})
type Values = z.infer<typeof schema>

export function effectiveTenantStatus(t: Tenant): "active" | "expiring" | "expired" | "terminated" {
  if (t.status === "terminated") return "terminated"
  const today = todayISO()
  if (t.leaseEnd < today) return "expired"
  if (t.leaseEnd <= addMonthsISO(today, 3)) return "expiring"
  return "active"
}

export function TenantFormDialog({
  tenant, isOpen, onOpenChange, presetUnitId, presetName, onCreated,
}: { tenant?: Tenant | null; isOpen: boolean; onOpenChange: (o: boolean) => void; presetUnitId?: string; presetName?: string; onCreated?: () => void }) {
  const units = useProperties((s) => s.items)
  const { add, update } = useTenants()
  const form = useForm<Values>({ resolver: zodResolver(schema) })
  const options = units.filter((u) => u.status === UnitStatus.Available || u.status === UnitStatus.Rented || u.id === presetUnitId)

  useEffect(() => {
    if (!isOpen) return
    const unit = tenant ? units.find((u) => u.name.startsWith(tenant.unitName)) : units.find((u) => u.id === presetUnitId)
    form.reset(
      tenant
        ? { ...tenant, unitId: unit?.id ?? "" }
        : { name: presetName ?? "", phone: "", email: "", unitId: presetUnitId ?? "", leaseStart: todayISO(), leaseEnd: addMonthsISO(todayISO(), 12), monthlyRent: unit ? Math.round(unit.price * 0.005) : 3000, securityDeposit: 0 },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, tenant])

  const save = form.handleSubmit((v) => {
    const unit = units.find((u) => u.id === v.unitId)
    if (!unit) return
    if (tenant) {
      update(tenant.id, { name: v.name, phone: v.phone, email: v.email, unitName: unit.name, siteName: unit.siteName, leaseStart: v.leaseStart, leaseEnd: v.leaseEnd, monthlyRent: v.monthlyRent, securityDeposit: v.securityDeposit, avatarInitials: initials(v.name) })
      toast.success("Tenant updated")
    } else {
      const t = add({ name: v.name, phone: v.phone, email: v.email, unitName: unit.name, siteName: unit.siteName, leaseStart: v.leaseStart, leaseEnd: v.leaseEnd, monthlyRent: v.monthlyRent, securityDeposit: v.securityDeposit, status: "active", avatarInitials: initials(v.name) })
      useLeases.getState().add({ tenantName: v.name, unitName: unit.name, siteName: unit.siteName, startDate: v.leaseStart, endDate: v.leaseEnd, monthlyRent: v.monthlyRent, depositAmount: v.securityDeposit, terms: "Standard 12-month residential lease.", status: "active" })
      useProperties.getState().update(unit.id, { status: UnitStatus.Rented, tenantName: v.name })
      useDeposits.getState().add({ id: t.id, status: "held", deductions: 0, note: "" })
      toast.success(`Lease created for ${v.name}`, { description: "Unit marked as rented" })
      onCreated?.()
    }
    onOpenChange(false)
  })

  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title={tenant ? "Edit tenant and lease" : "New tenant and lease"} size="lg" submitLabel={tenant ? "Save changes" : "Create lease"} onSubmit={save}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FInput control={form.control} name="name" label="Tenant name" />
        <FInput control={form.control} name="phone" label="Phone" type="tel" />
        <FInput control={form.control} name="email" label="Email" type="email" />
        <FSelect control={form.control} name="unitId" label="Unit" options={options.map((u) => ({ value: u.id, label: u.name }))} />
        <FDate control={form.control} name="leaseStart" label="Lease start" />
        <FDate control={form.control} name="leaseEnd" label="Lease end" />
        <FNumber control={form.control} name="monthlyRent" label="Monthly rent (SGD)" step={100} />
        <FNumber control={form.control} name="securityDeposit" label="Security deposit (SGD)" step={100} />
      </div>
    </FormDialog>
  )
}

export function TenantList() {
  const router = useRouter()
  const tenants = useTenants((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("name")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Tenant | null>(null)
  const [deleting, setDeleting] = useState<Tenant | null>(null)

  const rows = useMemo(() => {
    const list = tenants
      .filter((t) => (status === "all" ? true : effectiveTenantStatus(t) === status))
      .filter((t) => `${t.name} ${t.unitName} ${t.email}`.toLowerCase().includes(search.toLowerCase()))
    const cmp: Record<string, (a: Tenant, b: Tenant) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      rent: (a, b) => b.monthlyRent - a.monthlyRent,
      end: (a, b) => a.leaseEnd.localeCompare(b.leaseEnd),
    }
    return [...list].sort(cmp[sort])
  }, [tenants, status, search, sort])
  const { slice, page, pages, setPage } = usePaged(rows, 8)

  const edit = (t: Tenant) => { setEditing(t); setFormOpen(true) }
  const rowActions = (t: Tenant) => (
    <div className="flex gap-1">
      {allow("rentals", "edit") && <Button size="small" variant="ghost" onClick={() => edit(t)}>Edit</Button>}
      {allow("rentals", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(t)}>Delete</Button>}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        search={search} onSearch={(v) => { setSearch(v); setPage(1) }} placeholder="Search tenants or units"
        actions={allow("rentals", "create") && <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>New tenant</Button>}
      >
        <SelectBox label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "expiring", label: "Expiring soon" }, { value: "expired", label: "Expired" }, { value: "terminated", label: "Terminated" }]} />
        <SelectBox label="Sort" value={sort} onChange={setSort} options={[{ value: "name", label: "Name" }, { value: "rent", label: "Highest rent" }, { value: "end", label: "Lease end" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : rows.length === 0 ? (
        <EmptyBlock icon={RiGroupLine} title="No tenants found" description="Create a lease to onboard a tenant." action={allow("rentals", "create") ? <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>New tenant</Button> : undefined} />
      ) : (
        <>
          <ResponsiveList
            label="Tenants"
            rows={slice}
            onRowAction={(t) => router.push(`/rentals/${t.id}`)}
            columns={[
              { key: "n", header: "Tenant", cell: (t) => <span className="flex items-center gap-2"><Avatar size="sm" initials={t.avatarInitials} /><span className="text-body-medium text-text-primary">{t.name}</span></span> },
              { key: "u", header: "Unit", cell: (t) => t.unitName },
              { key: "r", header: "Rent", cell: (t) => fmtMoney(t.monthlyRent) },
              { key: "e", header: "Lease ends", cell: (t) => fmtDate(t.leaseEnd) },
              { key: "s", header: "Status", cell: (t) => <Tag>{effectiveTenantStatus(t)}</Tag> },
              { key: "a", header: "", cell: rowActions },
            ]}
            card={(t) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <button type="button" className="flex items-center gap-2 text-start" onClick={() => router.push(`/rentals/${t.id}`)}>
                    <Avatar size="sm" initials={t.avatarInitials} />
                    <span className="text-body-medium text-text-primary">{t.name}</span>
                  </button>
                  <Tag>{effectiveTenantStatus(t)}</Tag>
                </div>
                <p className="truncate text-body-regular text-text-secondary">{t.unitName}</p>
                <p className="text-body-regular text-text-secondary">{fmtMoney(t.monthlyRent)}/mo · ends {fmtDate(t.leaseEnd)}</p>
                {rowActions(t)}
              </div>
            )}
          />
          <Pager page={page} pages={pages} onChange={setPage} />
        </>
      )}
      <TenantFormDialog tenant={editing} isOpen={formOpen} onOpenChange={setFormOpen} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`tenant ${deleting?.name ?? ""}`} onConfirm={() => deleting && removeWithUndo(useTenants, deleting.id, "Tenant")} />
    </div>
  )
}
