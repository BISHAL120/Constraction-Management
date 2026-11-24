"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { z } from "zod"
import { RiAddLine, RiAlarmWarningLine, RiBuilding2Line, RiForbidLine, RiShieldCheckLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useVendors } from "@/lib/store"
import { useVendorProfiles } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { Vendor } from "@/types/vendors"
import { includesText } from "@/features/ops-kit/format"
import { FInput, FSelect, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Stars, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { TendersView } from "./tenders"
import { TRADES, avgRating, defaultProfile, expiryInfo, prequalScore } from "./utils"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  contactPerson: z.string().min(2, "Contact is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Enter a valid email"),
  tradeType: z.string().min(1, "Choose a trade"),
  status: z.string().min(1),
})
type Form = z.infer<typeof schema>
const empty: Form = { name: "", contactPerson: "", phone: "", email: "", tradeType: "", status: "active" }

export function VendorsView() {
  const ready = useReady()
  const can = useCan()
  const { items, add, update } = useVendors()
  const profiles = useVendorProfiles()
  const [tab, setTab] = useState("vendors")
  const [deleting, setDeleting] = useState<Vendor | null>(null)
  const dlg = useFormDialog(schema, empty)
  const profileOf = (id: string, rating: number) => profiles.items.find((p) => p.id === id) ?? defaultProfile(id, rating)

  const list = useList<Vendor>({
    items,
    search: (v, q) => includesText([v.name, v.contactPerson, v.tradeType, v.email], q),
    filters: {
      trade: (v, t) => v.tradeType === t,
      status: (v, s) => (s === "blacklisted" ? profileOf(v.id, v.rating).blacklisted : v.status === s && !profileOf(v.id, v.rating).blacklisted),
      alert: (v, a) => { const p = profileOf(v.id, v.rating); const w = Math.min(expiryInfo(p.licenceExpiry).days, expiryInfo(p.insuranceExpiry).days); return a === "expiring" ? w <= 30 : w > 30 },
    },
    sorters: {
      name: (a, b) => a.name.localeCompare(b.name),
      rating: (a, b) => profileRating(b) - profileRating(a),
      projects: (a, b) => b.projectsCompleted - a.projectsCompleted,
    },
    defaultSort: "name",
  })
  function profileRating(v: Vendor) {
    return avgRating(profileOf(v.id, v.rating))
  }

  const stats = useMemo(() => {
    const expiring = items.filter((v) => { const p = profiles.items.find((x) => x.id === v.id); return p && (expiryInfo(p.licenceExpiry).days <= 30 || expiryInfo(p.insuranceExpiry).days <= 30) })
    return { active: items.filter((v) => v.status === "active").length, expiring: expiring.length, blacklisted: profiles.items.filter((p) => p.blacklisted).length, prequalified: profiles.items.filter((p) => Object.values(p.prequal).every(Boolean)).length }
  }, [items, profiles.items])

  function save(v: Form) {
    const data = { ...v, status: v.status as Vendor["status"] }
    if (dlg.editId) { update(dlg.editId, data); notifySaved("Vendor") } else {
      const created = add({ ...data, rating: 3, projectsCompleted: 0, totalContracts: 0 })
      profiles.add({ ...defaultProfile(created.id, 3) })
      notifyCreated("Vendor")
    }
  }

  const Menu = ({ v }: { v: Vendor }) => (
    <RowMenu label={`Actions for ${v.name}`} actions={[
      { label: "Edit", onClick: () => dlg.openEdit({ name: v.name, contactPerson: v.contactPerson, phone: v.phone, email: v.email, tradeType: v.tradeType, status: v.status }, v.id), hidden: !can("vendors", "edit") },
      { label: v.status === "active" ? "Deactivate" : "Activate", onClick: () => update(v.id, { status: v.status === "active" ? "inactive" : "active" }), hidden: !can("vendors", "edit") },
      { label: "Delete", danger: true, onClick: () => setDeleting(v), hidden: !can("vendors", "delete") },
    ]} />
  )
  const StatusTag = ({ v }: { v: Vendor }) => profileOf(v.id, v.rating).blacklisted ? <Tag tone="danger">Blacklisted</Tag> : <Tag tone={v.status === "active" ? "success" : "neutral"}>{v.status}</Tag>
  const Alerts = ({ v }: { v: Vendor }) => {
    const p = profileOf(v.id, v.rating)
    const l = expiryInfo(p.licenceExpiry)
    const i = expiryInfo(p.insuranceExpiry)
    const bad = [l.days <= 30 && `Licence: ${l.label}`, i.days <= 30 && `Insurance: ${i.label}`].filter(Boolean) as string[]
    return bad.length ? <div className="flex flex-wrap gap-1">{bad.map((b) => <Tag key={b} tone={b.includes("Expired") ? "danger" : "warning"}>{b}</Tag>)}</div> : <span className="text-text-tertiary">-</span>
  }

  return (
    <Page title="Vendors" description="Subcontractors and suppliers: prequalification, ratings, expiries and tendering." actions={can("vendors", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew()}>Add vendor</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Active vendors" value={stats.active} icon={RiBuilding2Line} />
          <Kpi label="Expiry alerts" value={stats.expiring} icon={RiAlarmWarningLine} tone={stats.expiring ? "danger" : "default"} hint="Licence or insurance within 30 days" />
          <Kpi label="Fully prequalified" value={stats.prequalified} icon={RiShieldCheckLine} />
          <Kpi label="Blacklisted" value={stats.blacklisted} icon={RiForbidLine} />
        </KpiGrid>
      )}
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <TabList aria-label="Vendor views">
          <Tab id="vendors" count={items.length}>Vendors</Tab>
          <Tab id="tenders">Tenders</Tab>
        </TabList>
        <TabPanel id="vendors" className="flex flex-col gap-4">
          <Toolbar q={list.q} onQ={list.setQ} placeholder="Search vendors">
            <FilterSelect label="Trade" value={list.filterValues.trade ?? "all"} onChange={(v) => list.setFilter("trade", v)} options={opt(Array.from(new Set([...TRADES, ...items.map((v) => v.tradeType)])))} />
            <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }, { value: "blacklisted", label: "Blacklisted" }]} />
            <FilterSelect label="Compliance" value={list.filterValues.alert ?? "all"} onChange={(v) => list.setFilter("alert", v)} options={[{ value: "expiring", label: "Expiring or expired" }, { value: "ok", label: "Up to date" }]} />
            <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "name", label: "Name" }, { value: "rating", label: "Rating" }, { value: "projects", label: "Projects" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No vendors match" : "No vendors yet"} action={list.hasFilters ? { label: "Clear filters", onClick: list.clear } : can("vendors", "create") ? { label: "Add vendor", onClick: () => dlg.openNew() } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Vendors"
                rows={list.rows}
                rowKey={(v) => v.id}
                columns={[
                  { key: "n", header: "Vendor", cell: (v) => <Link href={`/vendors/${v.id}`} className="block min-w-0"><div className="text-body-medium text-text-primary hover:underline">{v.name}</div><div className="text-caption-1-medium text-text-tertiary">{v.contactPerson} · {v.email}</div></Link> },
                  { key: "t", header: "Trade", cell: (v) => <Tag>{v.tradeType}</Tag> },
                  { key: "r", header: "Rating", cell: (v) => <Stars value={profileRating(v)} /> },
                  { key: "p", header: "Prequal", cell: (v) => `${prequalScore(profileOf(v.id, v.rating))}/5` },
                  { key: "e", header: "Expiry alerts", cell: (v) => <Alerts v={v} /> },
                  { key: "s", header: "Status", cell: (v) => <StatusTag v={v} /> },
                  { key: "a", header: "", cell: (v) => <Menu v={v} /> },
                ]}
                card={(v) => (
                  <div>
                    <div className="mb-1 flex items-start justify-between gap-2"><Link href={`/vendors/${v.id}`} className="min-w-0"><div className="text-body-medium text-text-primary">{v.name}</div><div className="text-caption-1-medium text-text-tertiary">{v.tradeType} · {v.contactPerson}</div></Link><Menu v={v} /></div>
                    <CardRow label="Rating"><Stars value={profileRating(v)} /></CardRow>
                    <CardRow label="Prequalification">{prequalScore(profileOf(v.id, v.rating))}/5</CardRow>
                    <CardRow label="Status"><StatusTag v={v} /></CardRow>
                    <div className="mt-2"><Alerts v={v} /></div>
                  </div>
                )}
              />
              <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
            </>
          )}
        </TabPanel>
        <TabPanel id="tenders"><TendersView /></TabPanel>
      </Tabs>

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit vendor" : "Add vendor"} form={dlg.form} onValid={save}>
        <FInput form={dlg.form} name="name" label="Company name" wide />
        <FInput form={dlg.form} name="contactPerson" label="Contact person" />
        <FInput form={dlg.form} name="phone" label="Phone" />
        <FInput form={dlg.form} name="email" label="Email" type="email" wide />
        <FSelect form={dlg.form} name="tradeType" label="Trade" options={opt(TRADES)} />
        <FSelect form={dlg.form} name="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.name ?? "vendor"} onConfirm={() => deleting && removeWithUndo(useVendors, deleting.id, "Vendor")} />
    </Page>
  )
}
