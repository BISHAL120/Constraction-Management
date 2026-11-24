"use client"

import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiMoneyDollarCircleLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { useBookings, useInstallmentPlans } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { PaymentStatus } from "@/types"
import type { Booking, InstallmentPlan } from "@/types/sales"
import { buildSchedule, recordInstallment } from "@/features/commercial/actions"
import { addMonthsISO, downloadCsv, effectiveStatus, fmtDate, fmtMoney, todayISO } from "@/features/commercial/lib"
import { Card, EmptyBlock, FormDialog, ListSkeleton, Pager, ResponsiveList, SelectBox, StatTile, Tag, Toolbar, useMounted, usePaged, DateBox } from "@/features/commercial/ui"
import { PlanFields, planSchema, specFromValues } from "./plan-builder"

const builderSchema = z.object({ ...planSchema })
type BuilderValues = z.infer<typeof builderSchema>

export function InstallmentPlanView() {
  const plans = useInstallmentPlans((s) => s.items)
  const bookings = useBookings((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [bookingId, setBookingId] = useState("all")
  const [payTarget, setPayTarget] = useState<InstallmentPlan | null>(null)
  const [payDate, setPayDate] = useState(todayISO())
  const [buildFor, setBuildFor] = useState<Booking | null>(null)

  const bookingOf = (id: string) => bookings.find((b) => b.id === id)
  const rows = useMemo(
    () =>
      plans
        .map((p) => ({ ...p, eff: effectiveStatus(p.status, p.dueDate) }))
        .filter((p) => (status === "all" ? true : p.eff === status))
        .filter((p) => (bookingId === "all" ? true : p.bookingId === bookingId))
        .filter((p) => `${bookingOf(p.bookingId)?.buyerName ?? ""} ${bookingOf(p.bookingId)?.unitName ?? ""}`.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plans, bookings, status, bookingId, search],
  )
  const { slice, page, pages, setPage } = usePaged(rows, 10)

  const totals = useMemo(() => {
    const live = plans.filter((p) => p.status !== PaymentStatus.Cancelled)
    const eff = live.map((p) => ({ ...p, eff: effectiveStatus(p.status, p.dueDate) }))
    return {
      collected: eff.filter((p) => p.eff === PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0),
      outstanding: eff.filter((p) => p.eff !== PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0),
      overdue: eff.filter((p) => p.eff === PaymentStatus.Overdue).reduce((a, p) => a + p.amount, 0),
      overdueCount: eff.filter((p) => p.eff === PaymentStatus.Overdue).length,
    }
  }, [plans])

  const builderForm = useForm<BuilderValues>({
    resolver: zodResolver(builderSchema),
    defaultValues: { downPct: 20, planType: "equal", stageCount: 12, firstDue: addMonthsISO(todayISO(), 1), gapMonths: 1 },
  })
  const openBuilder = (b: Booking) => {
    builderForm.reset({ downPct: Math.round((b.downPayment / (b.totalPrice || 1)) * 100) || 20, planType: "equal", stageCount: 12, firstDue: addMonthsISO(todayISO(), 1), gapMonths: 1 })
    setBuildFor(b)
  }
  const saveBuilder = builderForm.handleSubmit((v) => {
    if (!buildFor) return
    const paid = plans.filter((p) => p.bookingId === buildFor.id && p.status === PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0)
    const remaining = Math.max(0, buildFor.totalPrice - paid)
    const rows = buildSchedule(remaining, specFromValues(v))
    const keep = plans.filter((p) => p.bookingId === buildFor.id && p.status === PaymentStatus.Paid)
    const store = useInstallmentPlans.getState()
    store.items.filter((p) => p.bookingId === buildFor.id && p.status !== PaymentStatus.Paid).forEach((p) => store.remove(p.id))
    rows.forEach((r, i) => useInstallmentPlans.getState().add({ bookingId: buildFor.id, installmentNo: keep.length + i + 1, dueDate: r.dueDate, amount: r.amount, status: PaymentStatus.Pending }))
    toast.success("Payment schedule rebuilt")
    setBuildFor(null)
  })

  const progress = (b: Booking) => {
    const mine = plans.filter((p) => p.bookingId === b.id && p.status !== PaymentStatus.Cancelled)
    const paid = mine.filter((p) => p.status === PaymentStatus.Paid)
    return { paid: paid.length, total: mine.length, amount: paid.reduce((a, p) => a + p.amount, 0) }
  }
  const activeBookings = bookings.filter((b) => b.status === "active")

  const actions = (p: InstallmentPlan & { eff: PaymentStatus }) =>
    allow("sales", "edit") && p.eff !== PaymentStatus.Paid && p.eff !== PaymentStatus.Cancelled ? (
      <Button size="small" variant="secondary" onClick={() => { setPayTarget(p); setPayDate(todayISO()) }}>Record payment</Button>
    ) : null

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Collected" value={fmtMoney(totals.collected)} icon={RiMoneyDollarCircleLine} />
        <StatTile label="Outstanding" value={fmtMoney(totals.outstanding)} />
        <StatTile label="Overdue" value={fmtMoney(totals.overdue)} hint={`${totals.overdueCount} instalment(s)`} />
        <StatTile label="Active plans" value={activeBookings.length} />
      </div>

      <Card>
        <h2 className="mb-3 text-title-3-semibold text-text-primary">Plan progress</h2>
        {activeBookings.length === 0 ? (
          <EmptyBlock title="No active bookings" description="Create a booking to generate a payment plan." />
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {activeBookings.map((b) => {
              const pr = progress(b)
              return (
                <li key={b.id} className="rounded-2xl border border-border-button-default p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-body-medium text-text-primary">{b.buyerName}</span>
                    <span className="text-caption-1-medium text-text-secondary">{pr.paid}/{pr.total} paid</span>
                  </div>
                  <p className="truncate text-body-regular text-text-secondary">{b.unitName}</p>
                  <div className="my-2 h-2 overflow-hidden rounded-full bg-background-secondary-default" role="progressbar" aria-valuenow={Math.round((pr.amount / (b.totalPrice || 1)) * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-chart-1" style={{ width: `${Math.min(100, (pr.amount / (b.totalPrice || 1)) * 100)}%` }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-caption-1-medium text-text-secondary">{fmtMoney(pr.amount)} of {fmtMoney(b.totalPrice)}</span>
                    {allow("sales", "edit") && <Button size="xs" variant="ghost" onClick={() => openBuilder(b)}>Rebuild plan</Button>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <div className="flex flex-col gap-4">
        <Toolbar
          search={search} onSearch={(v) => { setSearch(v); setPage(1) }} placeholder="Search buyer or unit"
          actions={<Button variant="secondary" onClick={() => downloadCsv("installments.csv", [["Buyer", "Unit", "No", "Due", "Amount", "Status", "Paid"], ...rows.map((p) => [bookingOf(p.bookingId)?.buyerName, bookingOf(p.bookingId)?.unitName, p.installmentNo, p.dueDate, p.amount, p.eff, p.paidDate ?? ""])])}>Export</Button>}
        >
          <SelectBox label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: "all", label: "All statuses" }, ...[PaymentStatus.Pending, PaymentStatus.Paid, PaymentStatus.Overdue, PaymentStatus.Cancelled].map((s) => ({ value: s, label: s }))]} />
          <SelectBox label="Booking" value={bookingId} onChange={(v) => { setBookingId(v); setPage(1) }} options={[{ value: "all", label: "All bookings" }, ...bookings.map((b) => ({ value: b.id, label: `${b.buyerName} (${b.id})` }))]} />
        </Toolbar>
        {!ready ? <ListSkeleton /> : rows.length === 0 ? (
          <EmptyBlock icon={RiMoneyDollarCircleLine} title="No instalments found" description="Adjust filters or create a booking." />
        ) : (
          <>
            <ResponsiveList
              label="Instalments"
              rows={slice}
              columns={[
                { key: "buyer", header: "Buyer", cell: (p) => bookingOf(p.bookingId)?.buyerName ?? p.bookingId },
                { key: "unit", header: "Unit", cell: (p) => bookingOf(p.bookingId)?.unitName ?? "-" },
                { key: "no", header: "#", cell: (p) => p.installmentNo },
                { key: "due", header: "Due", cell: (p) => fmtDate(p.dueDate) },
                { key: "amount", header: "Amount", cell: (p) => fmtMoney(p.amount) },
                { key: "status", header: "Status", cell: (p) => <Tag>{p.eff}</Tag> },
                { key: "a", header: "", cell: actions },
              ]}
              card={(p) => (
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-body-medium text-text-primary">{bookingOf(p.bookingId)?.buyerName} · #{p.installmentNo}</p>
                      <p className="truncate text-body-regular text-text-secondary">{bookingOf(p.bookingId)?.unitName}</p>
                    </div>
                    <Tag>{p.eff}</Tag>
                  </div>
                  <p className="text-body-regular text-text-secondary">{fmtMoney(p.amount)} · due {fmtDate(p.dueDate)}{p.paidDate ? ` · paid ${fmtDate(p.paidDate)}` : ""}</p>
                  {actions(p)}
                </div>
              )}
            />
            <Pager page={page} pages={pages} onChange={setPage} />
          </>
        )}
      </div>

      <FormDialog
        isOpen={!!payTarget} onOpenChange={(o) => !o && setPayTarget(null)} title="Record payment" size="sm" submitLabel="Mark as paid"
        description={payTarget ? `${fmtMoney(payTarget.amount)} for instalment #${payTarget.installmentNo}` : undefined}
        onSubmit={(e) => { e.preventDefault(); if (payTarget) recordInstallment(payTarget.id, payTarget.bookingId, payDate); setPayTarget(null) }}
      >
        <DateBox label="Payment date" value={payDate} onChange={setPayDate} />
      </FormDialog>

      <FormDialog
        isOpen={!!buildFor} onOpenChange={(o) => !o && setBuildFor(null)} title="Installment plan builder" size="xl" submitLabel="Rebuild schedule"
        description={buildFor ? `Rebuilds unpaid instalments for ${buildFor.buyerName}. Paid instalments are kept.` : undefined}
        onSubmit={saveBuilder}
      >
        <PlanFields
          control={builderForm.control}
          total={buildFor ? Math.max(0, buildFor.totalPrice - plans.filter((p) => p.bookingId === buildFor.id && p.status === PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0)) : 0}
        />
      </FormDialog>
    </div>
  )
}
