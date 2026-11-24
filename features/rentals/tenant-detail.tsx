"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RiArrowLeftLine, RiGroupLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { AlertDialog } from "@/components/base/modal/modal"
import { NumberField } from "@/components/base/number-field/number-field"
import { Input } from "@/components/base/input/input"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { useLeases, useTenants } from "@/lib/store"
import { useChecklists, useDeposits } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { PageHeader } from "@/features/shared/page-header"
import { generateRentSchedule, renewLease, terminateLease } from "@/features/commercial/actions"
import { MaintenanceBoard } from "@/features/commercial/maintenance"
import { fmtDate, fmtMoney, todayISO } from "@/features/commercial/lib"
import { Card, EmptyBlock, FormDialog, KeyValue, LinkButton, PageShell, SectionTitle, Tag } from "@/features/commercial/ui"
import { RentCollection } from "./rent-collection"
import { TenantFormDialog, effectiveTenantStatus } from "./tenant-list"
import { cx } from "@/utils/cx"

const STEPS = ["Application", "Screening", "Lease", "Renewal", "Termination"]
const DEFAULT_ITEMS = {
  "move-in": ["Keys and access cards handed over", "Meter readings recorded", "Inventory list signed", "Photos of unit condition taken", "Utilities account transferred"],
  "move-out": ["Keys and access cards returned", "Final meter readings recorded", "Damage inspection completed", "Cleaning verified", "Deposit deductions agreed"],
} as const

const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)

export function TenantDetail({ tenantId }: { tenantId: string }) {
  const router = useRouter()
  const allow = useCan()
  const tenant = useTenants((s) => s.items.find((t) => t.id === tenantId))
  const lease = useLeases((s) => s.items.find((l) => l.tenantName === tenant?.name && l.status !== "terminated") ?? s.items.find((l) => l.tenantName === tenant?.name))
  const deposits = useDeposits()
  const checklists = useChecklists()
  const [tab, setTab] = useState("lease")
  const [editOpen, setEditOpen] = useState(false)
  const [renewOpen, setRenewOpen] = useState(false)
  const [terminateOpen, setTerminateOpen] = useState(false)
  const [months, setMonths] = useState(12)
  const [rent, setRent] = useState(0)
  const [deduction, setDeduction] = useState(0)
  const [note, setNote] = useState("")

  if (!tenant) {
    return (
      <PageShell>
        <PageHeader title="Tenant not found" description="The requested tenant does not exist or was deleted." />
        <EmptyBlock icon={RiGroupLine} title="Tenant not found" action={<LinkButton href="/rentals">Back to rentals</LinkButton>} />
      </PageShell>
    )
  }

  const eff = effectiveTenantStatus(tenant)
  const today = todayISO()
  const daysLeft = daysBetween(today, tenant.leaseEnd)
  const stepIndex = eff === "terminated" ? 4 : eff === "active" ? 2 : 3
  const dep = deposits.items.find((d) => d.id === tenant.id) ?? { id: tenant.id, status: "held" as const, deductions: 0, note: "" }
  const refundable = Math.max(0, tenant.securityDeposit - dep.deductions)
  const saveDep = (patch: Partial<typeof dep>) => {
    if (deposits.items.some((d) => d.id === tenant.id)) deposits.update(tenant.id, patch)
    else deposits.add({ ...dep, ...patch })
  }
  const reminders = [90, 60, 30].map((d) => {
    const date = new Date(tenant.leaseEnd)
    date.setDate(date.getDate() - d)
    const iso = date.toISOString().slice(0, 10)
    return { label: `${d} days before expiry`, date: iso, passed: iso <= today }
  })

  const checklist = (kind: "move-in" | "move-out") => {
    const id = `${tenant.id}-${kind}`
    const found = checklists.items.find((c) => c.id === id)
    const items = found?.items ?? DEFAULT_ITEMS[kind].map((label) => ({ label, done: false }))
    const toggle = (i: number, done: boolean) => {
      const next = items.map((it, idx) => (idx === i ? { ...it, done } : it))
      if (found) checklists.update(id, { items: next })
      else checklists.add({ id, tenantId: tenant.id, kind, items: next })
    }
    const done = items.filter((i) => i.done).length
    return (
      <Card>
        <SectionTitle title={kind === "move-in" ? "Move-in inspection" : "Move-out inspection"} hint={`${done}/${items.length} complete`} />
        <ul className="flex flex-col gap-3">
          {items.map((it, i) => (
            <li key={it.label}><Checkbox isSelected={it.done} onChange={(v) => toggle(i, v)} isDisabled={!allow("rentals", "edit")}>{it.label}</Checkbox></li>
          ))}
        </ul>
      </Card>
    )
  }

  return (
    <PageShell>
      <div><Button variant="ghost" size="small" leadingIcon={RiArrowLeftLine} onClick={() => router.push("/rentals")}>Rentals</Button></div>
      <PageHeader title={tenant.name} description={`${tenant.unitName} · ${tenant.email} · ${tenant.phone}`} />
      <div className="flex flex-wrap items-center gap-2">
        <Tag>{eff}</Tag>
        <div className="flex flex-wrap gap-2 sm:ms-auto">
          {allow("rentals", "edit") && eff !== "terminated" && (
            <>
              <Button variant="secondary" onClick={() => { setRent(tenant.monthlyRent); setMonths(12); setRenewOpen(true) }}>Renew lease</Button>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit</Button>
              <Button variant="danger" onClick={() => setTerminateOpen(true)}>Terminate</Button>
            </>
          )}
        </div>
      </div>

      <Card>
        <SectionTitle title="Lease lifecycle" />
        <ol className="grid grid-cols-5 gap-1">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-col items-center gap-1 text-center">
              <span className={cx("h-1.5 w-full rounded-full", i <= stepIndex ? "bg-chart-1" : "bg-background-tertiary-default")} />
              <span className={cx("text-caption-1-medium", i === stepIndex ? "text-text-primary" : "text-text-secondary")}>{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {reminders.map((r) => (
            <div key={r.label} className="rounded-2xl bg-background-secondary-default p-3">
              <p className="text-body-medium text-text-primary">{r.label}</p>
              <p className="text-body-regular text-text-secondary">{fmtDate(r.date)}</p>
              <Tag color={r.passed ? "rose" : "neutral"}>{r.passed ? "Reminder due" : "Scheduled"}</Tag>
            </div>
          ))}
        </div>
        <p className="mt-3 text-body-regular text-text-secondary">
          {eff === "terminated" ? "This lease has been terminated." : daysLeft < 0 ? `Lease expired ${Math.abs(daysLeft)} days ago. Renew or terminate.` : `${daysLeft} days until lease expiry on ${fmtDate(tenant.leaseEnd)}.`}
        </p>
      </Card>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <TabList aria-label="Tenant sections">
            <Tab id="lease">Lease</Tab><Tab id="rent">Rent schedule</Tab><Tab id="deposit">Deposit</Tab><Tab id="maintenance">Maintenance</Tab><Tab id="checklist">Checklists</Tab>
          </TabList>
        </div>
        <TabPanel id="lease">
          <Card>
            <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
              <div className="divide-y divide-border-button-default">
                <KeyValue label="Unit">{tenant.unitName}</KeyValue>
                <KeyValue label="Monthly rent">{fmtMoney(tenant.monthlyRent)}</KeyValue>
                <KeyValue label="Security deposit">{fmtMoney(tenant.securityDeposit)}</KeyValue>
              </div>
              <div className="divide-y divide-border-button-default">
                <KeyValue label="Start">{fmtDate(tenant.leaseStart)}</KeyValue>
                <KeyValue label="End">{fmtDate(tenant.leaseEnd)}</KeyValue>
                <KeyValue label="Lease status">{lease ? <Tag>{lease.status}</Tag> : "-"}</KeyValue>
              </div>
            </div>
            <p className="mt-3 text-body-regular text-text-secondary">{lease?.terms ?? "No terms recorded."}</p>
          </Card>
        </TabPanel>
        <TabPanel id="rent">
          <div className="flex flex-col gap-3">
            {allow("rentals", "create") && <div><Button variant="secondary" onClick={() => generateRentSchedule(tenant)}>Generate rent schedule</Button></div>}
            <RentCollection tenantName={tenant.name} />
          </div>
        </TabPanel>
        <TabPanel id="deposit">
          <Card>
            <SectionTitle title="Security deposit" action={<Tag>{dep.status}</Tag>} />
            <div className="divide-y divide-border-button-default">
              <KeyValue label="Held">{fmtMoney(tenant.securityDeposit)}</KeyValue>
              <KeyValue label="Deductions">{fmtMoney(dep.deductions)}</KeyValue>
              <KeyValue label="Refundable">{fmtMoney(refundable)}</KeyValue>
            </div>
            {dep.note && <p className="mt-2 text-body-regular text-text-secondary">{dep.note}</p>}
            {allow("rentals", "edit") && dep.status !== "refunded" && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
                <NumberField label="Add deduction (SGD)" value={deduction} minValue={0} onChange={(v) => setDeduction(Number.isNaN(v) ? 0 : v)} />
                <Input label="Reason" value={note} onChange={setNote} />
                <Button variant="secondary" onClick={() => { if (deduction > 0) { saveDep({ deductions: dep.deductions + deduction, note: note || dep.note }); setDeduction(0); setNote(""); toast.success("Deduction recorded") } }}>Add deduction</Button>
              </div>
            )}
            {allow("rentals", "edit") && dep.status !== "refunded" && (
              <div className="mt-3"><Button onClick={() => { saveDep({ status: dep.deductions > 0 ? "partial-refund" : "refunded" }); toast.success(`Refund of ${fmtMoney(refundable)} processed`) }}>Refund {fmtMoney(refundable)}</Button></div>
            )}
          </Card>
        </TabPanel>
        <TabPanel id="maintenance">
          <Card><MaintenanceBoard source="tenant" tenantId={tenant.id} unitName={tenant.unitName} module="rentals" defaultReporter={tenant.name} /></Card>
        </TabPanel>
        <TabPanel id="checklist">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{checklist("move-in")}{checklist("move-out")}</div>
        </TabPanel>
      </Tabs>

      <TenantFormDialog tenant={tenant} isOpen={editOpen} onOpenChange={setEditOpen} />
      <FormDialog isOpen={renewOpen} onOpenChange={setRenewOpen} title="Renew lease" size="sm" submitLabel="Renew" onSubmit={(e) => { e.preventDefault(); renewLease(tenant, months, rent); setRenewOpen(false) }}>
        <NumberField label="Extend by (months)" value={months} minValue={1} maxValue={60} onChange={(v) => setMonths(Number.isNaN(v) ? 12 : v)} />
        <NumberField label="New monthly rent (SGD)" value={rent} minValue={1} step={100} onChange={(v) => setRent(Number.isNaN(v) ? tenant.monthlyRent : v)} />
      </FormDialog>
      <AlertDialog isOpen={terminateOpen} onOpenChange={setTerminateOpen} title={`Terminate lease for ${tenant.name}?`} description="The unit is released and the deposit moves to settlement." confirmLabel="Terminate" onConfirm={() => terminateLease(tenant)} />
    </PageShell>
  )
}
