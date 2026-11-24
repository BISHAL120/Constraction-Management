"use client"

import { useMemo, useState } from "react"
import { RiMoneyDollarCircleLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { useRentPayments, useTenants } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { PaymentStatus } from "@/types"
import type { RentPayment } from "@/types/rentals"
import { generateRentSchedule, lateFee } from "@/features/commercial/actions"
import { DateBox, EmptyBlock, FormDialog, ListSkeleton, Pager, ResponsiveList, SelectBox, StatTile, Tag, Toolbar, useMounted, usePaged } from "@/features/commercial/ui"
import { downloadCsv, effectiveStatus, fmtDate, fmtMoney, todayISO } from "@/features/commercial/lib"
import { toast } from "@/components/base/toast/toast"

export function recordRentPayment(p: RentPayment, paidDate: string, charge: boolean) {
  const store = useRentPayments.getState()
  store.update(p.id, { status: PaymentStatus.Paid, paidDate })
  const fee = charge ? lateFee(p.amount, p.dueDate) : 0
  if (fee > 0) {
    store.add({ tenantName: p.tenantName, unitName: p.unitName, month: `Late fee ${p.month}`, amount: fee, dueDate: p.dueDate, paidDate, status: PaymentStatus.Paid })
  }
  toast.success("Rent payment recorded", { description: fee ? `Includes late fee of ${fmtMoney(fee)}` : undefined })
}

export function RentCollection({ tenantName }: { tenantName?: string }) {
  const payments = useRentPayments((s) => s.items)
  const tenants = useTenants((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [target, setTarget] = useState<RentPayment | null>(null)
  const [date, setDate] = useState(todayISO())
  const [charge, setCharge] = useState(true)

  const withEff = useMemo(() => payments.filter((p) => (tenantName ? p.tenantName === tenantName : true)).map((p) => ({ ...p, eff: effectiveStatus(p.status, p.dueDate) })), [payments, tenantName])
  const rows = useMemo(
    () => withEff.filter((p) => (status === "all" ? true : p.eff === status)).filter((p) => `${p.tenantName} ${p.unitName} ${p.month}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    [withEff, status, search],
  )
  const { slice, page, pages, setPage } = usePaged(rows, 10)
  const sum = (s: PaymentStatus) => withEff.filter((p) => p.eff === s).reduce((a, p) => a + p.amount, 0)
  const fees = withEff.filter((p) => p.eff === PaymentStatus.Overdue).reduce((a, p) => a + lateFee(p.amount, p.dueDate), 0)

  const act = (p: RentPayment & { eff: PaymentStatus }) =>
    allow("rentals", "edit") && p.eff !== PaymentStatus.Paid ? <Button size="small" variant="secondary" onClick={() => { setTarget(p); setDate(todayISO()); setCharge(true) }}>Record</Button> : null

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Collected" value={fmtMoney(sum(PaymentStatus.Paid))} icon={RiMoneyDollarCircleLine} />
        <StatTile label="Pending" value={fmtMoney(sum(PaymentStatus.Pending))} />
        <StatTile label="Overdue" value={fmtMoney(sum(PaymentStatus.Overdue))} />
        <StatTile label="Late fees accrued" value={fmtMoney(fees)} hint="5% of overdue rent" />
      </div>
      <Toolbar
        search={search} onSearch={(v) => { setSearch(v); setPage(1) }} placeholder="Search tenant, unit or month"
        actions={
          <>
            <Button variant="secondary" onClick={() => downloadCsv("rent-payments.csv", [["Tenant", "Unit", "Month", "Amount", "Due", "Paid", "Status"], ...rows.map((p) => [p.tenantName, p.unitName, p.month, p.amount, p.dueDate, p.paidDate ?? "", p.eff])])}>Export</Button>
            {allow("rentals", "create") && !tenantName && (
              <Button variant="secondary" onClick={() => tenants.filter((t) => t.status !== "terminated").forEach(generateRentSchedule)}>Generate schedules</Button>
            )}
          </>
        }
      >
        <SelectBox label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: "all", label: "All statuses" }, ...[PaymentStatus.Pending, PaymentStatus.Paid, PaymentStatus.Overdue].map((s) => ({ value: s, label: s }))]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : rows.length === 0 ? (
        <EmptyBlock icon={RiMoneyDollarCircleLine} title="No rent invoices" description="Generate a rent schedule from the tenant or use Generate schedules." />
      ) : (
        <>
          <ResponsiveList
            label="Rent payments"
            rows={slice}
            columns={[
              { key: "t", header: "Tenant", cell: (p) => p.tenantName },
              { key: "m", header: "Month", cell: (p) => p.month },
              { key: "a", header: "Amount", cell: (p) => fmtMoney(p.amount) },
              { key: "d", header: "Due", cell: (p) => fmtDate(p.dueDate) },
              { key: "late", header: "Late fee", cell: (p) => (p.eff === PaymentStatus.Overdue ? fmtMoney(lateFee(p.amount, p.dueDate)) : "-") },
              { key: "s", header: "Status", cell: (p) => <Tag>{p.eff}</Tag> },
              { key: "x", header: "", cell: act },
            ]}
            card={(p) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="text-body-medium text-text-primary">{p.tenantName}</p><p className="text-body-regular text-text-secondary">{p.month}</p></div>
                  <Tag>{p.eff}</Tag>
                </div>
                <p className="text-body-regular text-text-secondary">{fmtMoney(p.amount)} · due {fmtDate(p.dueDate)}{p.eff === PaymentStatus.Overdue ? ` · late fee ${fmtMoney(lateFee(p.amount, p.dueDate))}` : ""}</p>
                {act(p)}
              </div>
            )}
          />
          <Pager page={page} pages={pages} onChange={setPage} />
        </>
      )}
      <FormDialog
        isOpen={!!target} onOpenChange={(o) => !o && setTarget(null)} title="Record rent payment" size="sm" submitLabel="Mark as paid"
        description={target ? `${target.tenantName} · ${target.month} · ${fmtMoney(target.amount)}` : undefined}
        onSubmit={(e) => { e.preventDefault(); if (target) recordRentPayment(target, date, charge); setTarget(null) }}
      >
        <DateBox label="Payment date" value={date} onChange={setDate} />
        {target && lateFee(target.amount, target.dueDate) > 0 && (
          <Checkbox isSelected={charge} onChange={setCharge}>Charge late fee of {fmtMoney(lateFee(target.amount, target.dueDate))}</Checkbox>
        )}
      </FormDialog>
    </div>
  )
}
