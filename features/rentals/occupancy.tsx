"use client"

import { useMemo } from "react"
import { RiBuilding2Line, RiDownloadLine, RiPercentLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { useLeases, useProperties, useTenants } from "@/lib/store"
import { UnitStatus } from "@/types"
import { SimpleBar } from "@/features/commercial/chart"
import { downloadCsv, fmtDate, fmtMoney, fmtMoneyCompact } from "@/features/commercial/lib"
import { Card, ResponsiveList, SectionTitle, StatTile } from "@/features/commercial/ui"
import { effectiveTenantStatus } from "./tenant-list"

/** Vacancy and occupancy dashboard with rent-roll export. */
export function OccupancyDashboard() {
  const units = useProperties((s) => s.items)
  const tenants = useTenants((s) => s.items)
  const leases = useLeases((s) => s.items)

  const data = useMemo(() => {
    const active = tenants.filter((t) => t.status !== "terminated")
    const rentable = units.filter((u) => u.status === UnitStatus.Rented || u.status === UnitStatus.Available)
    const rented = units.filter((u) => u.status === UnitStatus.Rented).length
    const occ = rentable.length ? Math.round((rented / rentable.length) * 100) : 0
    const monthly = active.reduce((a, t) => a + t.monthlyRent, 0)
    const bySite = Array.from(new Set(rentable.map((u) => u.siteName))).map((site) => {
      const list = rentable.filter((u) => u.siteName === site)
      return { site: site.split(" ").slice(0, 2).join(" "), occupancy: Math.round((list.filter((u) => u.status === UnitStatus.Rented).length / list.length) * 100) }
    })
    return { active, rented, vacant: rentable.length - rented, occ, monthly, bySite }
  }, [units, tenants])

  const rentRoll = data.active.map((t) => ({ id: t.id, tenant: t.name, unit: t.unitName, rent: t.monthlyRent, deposit: t.securityDeposit, start: t.leaseStart, end: t.leaseEnd, status: effectiveTenantStatus(t), lease: leases.find((l) => l.tenantName === t.name)?.id ?? "-" }))
  const vacant = units.filter((u) => u.status === UnitStatus.Available)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Occupancy" value={`${data.occ}%`} icon={RiPercentLine} />
        <StatTile label="Rented units" value={data.rented} icon={RiBuilding2Line} />
        <StatTile label="Vacant units" value={data.vacant} />
        <StatTile label="Monthly rent roll" value={fmtMoneyCompact(data.monthly)} hint={`${fmtMoney(data.monthly * 12)} annualised`} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Occupancy by site" hint="Share of rentable units currently rented" />
          <SimpleBar data={data.bySite} xKey="site" yKey="occupancy" format={(n) => `${n}%`} colorByIndex />
        </Card>
        <Card>
          <SectionTitle title="Vacant units" hint="Available for lease or sale" />
          <ul className="divide-y divide-border-button-default">
            {vacant.map((u) => <li key={u.id} className="flex justify-between gap-2 py-2 text-body-regular"><span className="truncate text-text-primary">{u.name}</span><span className="shrink-0 text-text-secondary">{u.size} sqft</span></li>)}
            {vacant.length === 0 && <li className="py-4 text-body-regular text-text-secondary">No vacant units.</li>}
          </ul>
        </Card>
      </div>
      <Card>
        <SectionTitle
          title="Rent roll"
          action={<Button variant="secondary" leadingIcon={RiDownloadLine} onClick={() => downloadCsv("rent-roll.csv", [["Lease", "Tenant", "Unit", "Monthly rent", "Deposit", "Start", "End", "Status"], ...rentRoll.map((r) => [r.lease, r.tenant, r.unit, r.rent, r.deposit, r.start, r.end, r.status])])}>Export CSV</Button>}
        />
        <ResponsiveList
          label="Rent roll"
          rows={rentRoll}
          columns={[
            { key: "t", header: "Tenant", cell: (r) => r.tenant },
            { key: "u", header: "Unit", cell: (r) => r.unit },
            { key: "r", header: "Rent", cell: (r) => fmtMoney(r.rent) },
            { key: "d", header: "Deposit", cell: (r) => fmtMoney(r.deposit) },
            { key: "e", header: "Ends", cell: (r) => fmtDate(r.end) },
          ]}
          card={(r) => (
            <div className="flex flex-col gap-1">
              <p className="text-body-medium text-text-primary">{r.tenant}</p>
              <p className="truncate text-body-regular text-text-secondary">{r.unit}</p>
              <p className="text-body-regular text-text-secondary">{fmtMoney(r.rent)}/mo · ends {fmtDate(r.end)}</p>
            </div>
          )}
        />
      </Card>
    </div>
  )
}
