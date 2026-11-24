"use client"

import { useMemo, useState } from "react"
import { RiBuilding2Line, RiCalendarCheckLine, RiMoneyDollarCircleLine, RiGroupLine } from "@remixicon/react"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { useRentPayments, useTenants } from "@/lib/store"
import { PaymentStatus } from "@/types"
import { MaintenanceBoard } from "@/features/commercial/maintenance"
import { effectiveStatus, fmtMoneyCompact } from "@/features/commercial/lib"
import { Card, StatTile } from "@/features/commercial/ui"
import { Applications } from "./applications"
import { OccupancyDashboard } from "./occupancy"
import { RentCollection } from "./rent-collection"
import { TenantList, effectiveTenantStatus } from "./tenant-list"

export function RentalHub() {
  const tenants = useTenants((s) => s.items)
  const payments = useRentPayments((s) => s.items)
  const [tab, setTab] = useState("tenants")
  const stats = useMemo(() => {
    const live = tenants.filter((t) => t.status !== "terminated")
    return {
      active: live.length,
      expiring: tenants.filter((t) => effectiveTenantStatus(t) === "expiring").length,
      monthly: live.reduce((a, t) => a + t.monthlyRent, 0),
      overdue: payments.filter((p) => effectiveStatus(p.status, p.dueDate) === PaymentStatus.Overdue).reduce((a, p) => a + p.amount, 0),
    }
  }, [tenants, payments])

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Active leases" value={stats.active} icon={RiGroupLine} />
        <StatTile label="Expiring in 3 months" value={stats.expiring} icon={RiCalendarCheckLine} />
        <StatTile label="Monthly rent" value={fmtMoneyCompact(stats.monthly)} icon={RiBuilding2Line} />
        <StatTile label="Overdue rent" value={fmtMoneyCompact(stats.overdue)} icon={RiMoneyDollarCircleLine} />
      </div>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <TabList aria-label="Rental views">
            <Tab id="tenants">Tenants</Tab>
            <Tab id="applications">Applications</Tab>
            <Tab id="rent">Rent collection</Tab>
            <Tab id="maintenance">Maintenance</Tab>
            <Tab id="occupancy">Occupancy</Tab>
          </TabList>
        </div>
        <TabPanel id="tenants"><TenantList /></TabPanel>
        <TabPanel id="applications"><Applications /></TabPanel>
        <TabPanel id="rent"><RentCollection /></TabPanel>
        <TabPanel id="maintenance"><Card><MaintenanceBoard source="tenant" module="rentals" /></Card></TabPanel>
        <TabPanel id="occupancy"><OccupancyDashboard /></TabPanel>
      </Tabs>
    </div>
  )
}
