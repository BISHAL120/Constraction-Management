"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { RiAddLine, RiBuilding2Line, RiDownloadLine, RiStackLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProperties } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { PropertyUnit } from "@/types/properties"
import { UNIT_STATUSES, downloadCsv, fmtMoney, fmtMoneyCompact, unitColor, unitLabel } from "@/features/commercial/lib"
import {
  Card, EmptyBlock, ListSkeleton, Pager, ResponsiveList, SelectBox, StatTile, Tag, Toolbar, useMounted, usePaged,
} from "@/features/commercial/ui"
import { MaintenanceBoard } from "@/features/commercial/maintenance"
import { PriceList } from "./price-list"
import { StackingPlan } from "./stacking-plan"
import { BulkCreateDialog, UnitFormDialog, useSiteOptions } from "./unit-form"

type SortKey = "name" | "price-asc" | "price-desc" | "floor" | "size"

export function PropertyList() {
  const router = useRouter()
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const siteOptions = useSiteOptions()
  const [tab, setTab] = useState("units")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [site, setSite] = useState("all")
  const [sort, setSort] = useState<SortKey>("name")
  const [formOpen, setFormOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [editing, setEditing] = useState<PropertyUnit | null>(null)
  const [deleting, setDeleting] = useState<PropertyUnit | null>(null)

  const stats = useMemo(() => {
    const count = (s: UnitStatus) => units.filter((u) => u.status === s).length
    const sold = units.filter((u) => u.status === UnitStatus.Sold)
    return {
      total: units.length,
      available: count(UnitStatus.Available),
      reserved: count(UnitStatus.Booked),
      soldRented: count(UnitStatus.Sold) + count(UnitStatus.Rented),
      inventory: units.filter((u) => u.status === UnitStatus.Available).reduce((a, u) => a + u.price, 0),
      soldValue: sold.reduce((a, u) => a + u.price, 0),
    }
  }, [units])

  const rows = useMemo(() => {
    const q = search.toLowerCase()
    const list = units
      .filter((u) => (status === "all" ? true : u.status === status))
      .filter((u) => (site === "all" ? true : u.siteName === site))
      .filter((u) => `${u.name} ${u.siteName} ${u.buyerName ?? ""} ${u.tenantName ?? ""}`.toLowerCase().includes(q))
    const cmp: Record<SortKey, (a: PropertyUnit, b: PropertyUnit) => number> = {
      name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }),
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      floor: (a, b) => b.floor - a.floor,
      size: (a, b) => b.size - a.size,
    }
    return [...list].sort(cmp[sort])
  }, [units, search, status, site, sort])
  const { slice, page, pages, setPage } = usePaged(rows, 8)

  const exportCsv = () =>
    downloadCsv("units.csv", [
      ["Unit", "Site", "Floor", "Beds", "Baths", "Size sqft", "Price", "Status"],
      ...rows.map((u) => [u.name, u.siteName, u.floor, u.bedrooms, u.bathrooms, u.size, u.price, unitLabel(u.status)]),
    ])

  const openEdit = (u: PropertyUnit) => { setEditing(u); setFormOpen(true) }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total units" value={stats.total} icon={RiBuilding2Line} />
        <StatTile label="Available" value={stats.available} hint={`${fmtMoneyCompact(stats.inventory)} inventory`} icon={RiStackLine} />
        <StatTile label="Reserved" value={stats.reserved} />
        <StatTile label="Sold / rented" value={stats.soldRented} hint={`${fmtMoneyCompact(stats.soldValue)} sold value`} />
      </div>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <TabList aria-label="Property views">
            <Tab id="units">Units</Tab>
            <Tab id="stacking">Stacking plan</Tab>
            <Tab id="prices">Price list</Tab>
            <Tab id="maintenance">Maintenance</Tab>
          </TabList>
        </div>

        <TabPanel id="units" className="flex flex-col gap-4">
          <Toolbar
            search={search}
            onSearch={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search units, buyers, tenants"
            actions={
              <>
                <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={exportCsv}>Export</Button>
                {allow("properties", "create") && (
                  <>
                    <Button variant="secondary" onClick={() => setBulkOpen(true)}>Bulk create</Button>
                    <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>Add unit</Button>
                  </>
                )}
              </>
            }
          >
            <SelectBox
              label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }}
              options={[{ value: "all", label: "All statuses" }, ...UNIT_STATUSES.map((s) => ({ value: s, label: unitLabel(s) }))]}
            />
            <SelectBox label="Site" value={site} onChange={(v) => { setSite(v); setPage(1) }} options={[{ value: "all", label: "All sites" }, ...siteOptions]} />
            <SelectBox
              label="Sort" value={sort} onChange={(v) => setSort(v as SortKey)}
              options={[
                { value: "name", label: "Name" }, { value: "price-asc", label: "Price: low to high" },
                { value: "price-desc", label: "Price: high to low" }, { value: "floor", label: "Floor" }, { value: "size", label: "Size" },
              ]}
            />
          </Toolbar>

          {!ready ? (
            <ListSkeleton />
          ) : rows.length === 0 ? (
            <EmptyBlock
              icon={RiBuilding2Line}
              title="No units match"
              description="Adjust the filters or add a new unit."
              action={allow("properties", "create") ? <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>Add unit</Button> : undefined}
            />
          ) : (
            <>
              <ResponsiveList
                label="Units"
                rows={slice}
                onRowAction={(u) => router.push(`/properties/${u.id}`)}
                columns={[
                  { key: "name", header: "Unit", cell: (u) => <span className="text-body-medium text-text-primary">{u.name}</span> },
                  { key: "layout", header: "Layout", cell: (u) => `${u.bedrooms} bed · ${u.bathrooms} bath · ${u.size} sqft` },
                  { key: "floor", header: "Floor", cell: (u) => u.floor },
                  { key: "price", header: "Price", cell: (u) => fmtMoney(u.price) },
                  { key: "status", header: "Status", cell: (u) => <Tag color={unitColor(u.status)}>{unitLabel(u.status)}</Tag> },
                  {
                    key: "actions", header: "Actions",
                    cell: (u) => (
                      <div className="flex gap-1">
                        {allow("properties", "edit") && <Button size="small" variant="ghost" onClick={() => openEdit(u)}>Edit</Button>}
                        {allow("properties", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(u)}>Delete</Button>}
                      </div>
                    ),
                  },
                ]}
                card={(u) => (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <button type="button" className="text-start text-body-medium text-text-primary" onClick={() => router.push(`/properties/${u.id}`)}>{u.name}</button>
                      <Tag color={unitColor(u.status)}>{unitLabel(u.status)}</Tag>
                    </div>
                    <p className="text-body-regular text-text-secondary">{u.bedrooms} bed · {u.bathrooms} bath · {u.size} sqft · L{u.floor}</p>
                    <p className="text-body-medium text-text-primary">{fmtMoney(u.price)}</p>
                    <div className="flex gap-2">
                      {allow("properties", "edit") && <Button size="small" variant="secondary" onClick={() => openEdit(u)}>Edit</Button>}
                      {allow("properties", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(u)}>Delete</Button>}
                    </div>
                  </div>
                )}
              />
              <Pager page={page} pages={pages} onChange={setPage} />
            </>
          )}
        </TabPanel>

        <TabPanel id="stacking"><StackingPlan /></TabPanel>
        <TabPanel id="prices"><PriceList /></TabPanel>
        <TabPanel id="maintenance"><Card><MaintenanceBoard source="facility" module="properties" defaultReporter="Facility team" /></Card></TabPanel>
      </Tabs>

      <UnitFormDialog unit={editing} isOpen={formOpen} onOpenChange={setFormOpen} />
      <BulkCreateDialog isOpen={bulkOpen} onOpenChange={setBulkOpen} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`unit ${deleting?.name ?? ""}`}
        onConfirm={() => deleting && removeWithUndo(useProperties, deleting.id, "Unit")}
      />
    </div>
  )
}
