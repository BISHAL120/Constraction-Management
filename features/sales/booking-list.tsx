"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiFileList3Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { AlertDialog } from "@/components/base/modal/modal"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useBookings, useInstallmentPlans, useProperties } from "@/lib/store"
import { useAgents, useBookingExt, useLeads } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { PaymentStatus, UnitStatus } from "@/types"
import type { Booking } from "@/types/sales"
import type { PropertyUnit } from "@/types/properties"
import { advanceBooking, cancelBooking, createBooking } from "@/features/commercial/actions"
import { addMonthsISO, downloadCsv, fmtDate, fmtMoney, todayISO } from "@/features/commercial/lib"
import {
  EmptyBlock, FInput, FNumber, FSelect, FormDialog, ListSkeleton, Pager, ResponsiveList, SelectBox, Tag, Toolbar, useMounted, usePaged,
} from "@/features/commercial/ui"
import { PlanFields, planLabel, planSchema, specFromValues } from "./plan-builder"
import { QuotationDialog } from "./quotation"

const schema = z.object({
  unitId: z.string().min(1, "Choose a unit"),
  buyerName: z.string().min(2, "Buyer name is required"),
  buyerPhone: z.string().min(6, "Phone is required"),
  buyerEmail: z.string().email("Valid email required"),
  agentId: z.string(),
  leadId: z.string(),
  discount: z.number().min(0),
  reservationFee: z.number().min(0),
  ...planSchema,
})
type Values = z.infer<typeof schema>

const STAGE_LABEL = { reservation: "Reservation", agreement: "SPA signed", payment: "Payment schedule" } as const

export function NewBookingDialog({
  isOpen, onOpenChange, unitId, leadId,
}: { isOpen: boolean; onOpenChange: (o: boolean) => void; unitId?: string; leadId?: string }) {
  const units = useProperties((s) => s.items)
  const leads = useLeads((s) => s.items)
  const agents = useAgents((s) => s.items)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      unitId: "", buyerName: "", buyerPhone: "", buyerEmail: "", agentId: "", leadId: "", discount: 0, reservationFee: 5000,
      downPct: 20, planType: "equal", stageCount: 12, firstDue: addMonthsISO(todayISO(), 1), gapMonths: 1,
    },
  })
  const available = units.filter((u) => u.status === UnitStatus.Available || u.id === unitId)
  const selected = units.find((u) => u.id === form.watch("unitId"))
  const discount = form.watch("discount") || 0

  useEffect(() => {
    if (!isOpen) return
    const lead = leads.find((l) => l.id === leadId)
    form.reset({
      ...form.getValues(),
      unitId: unitId ?? lead?.interestedUnitId ?? "",
      leadId: leadId ?? "",
      agentId: lead?.agentId ?? "",
      buyerName: lead?.name ?? "",
      buyerPhone: lead?.phone ?? "",
      buyerEmail: lead?.email ?? "",
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const save = form.handleSubmit((v) => {
    const unit = units.find((u) => u.id === v.unitId)
    if (!unit) return
    createBooking({
      unit, buyerName: v.buyerName, buyerPhone: v.buyerPhone, buyerEmail: v.buyerEmail,
      agentId: v.agentId && v.agentId !== "none" ? v.agentId : undefined, leadId: v.leadId || undefined, discount: v.discount, reservationFee: v.reservationFee,
      spec: specFromValues(v), paymentPlan: planLabel(v),
    })
    onOpenChange(false)
  })

  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title="New booking" description="Reserve a unit and generate its payment schedule." submitLabel="Reserve unit" size="xl" onSubmit={save}>
      <FSelect control={form.control} name="unitId" label="Unit" options={available.map((u) => ({ value: u.id, label: `${u.name} · ${fmtMoney(u.price)}` }))} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FInput control={form.control} name="buyerName" label="Buyer name" />
        <FInput control={form.control} name="buyerPhone" label="Phone" type="tel" />
        <FInput control={form.control} name="buyerEmail" label="Email" type="email" />
        <FSelect control={form.control} name="agentId" label="Agent (optional)" options={[{ value: "none", label: "Direct sale" }, ...agents.filter((a) => a.status === "active").map((a) => ({ value: a.id, label: `${a.name} (${a.commissionRate}%)` }))]} />
        <FNumber control={form.control} name="discount" label="Discount (SGD)" step={1000} />
        <FNumber control={form.control} name="reservationFee" label="Reservation fee (SGD)" step={500} />
      </div>
      <PlanFields control={form.control} total={Math.max(0, (selected?.price ?? 0) - discount)} />
    </FormDialog>
  )
}

function BookingListInner() {
  const searchParams = useSearchParams()
  const bookings = useBookings((s) => s.items)
  const plans = useInstallmentPlans((s) => s.items)
  const exts = useBookingExt((s) => s.items)
  const agents = useAgents((s) => s.items)
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("date-desc")
  const [newOpen, setNewOpen] = useState(!!searchParams.get("unit"))
  const [quote, setQuote] = useState<PropertyUnit | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [delTarget, setDelTarget] = useState<Booking | null>(null)

  const paidOf = (id: string) => plans.filter((p) => p.bookingId === id && p.status === PaymentStatus.Paid).reduce((a, p) => a + p.amount, 0)
  const extOf = (id: string) => exts.find((e) => e.id === id)

  const rows = useMemo(() => {
    const list = bookings
      .filter((b) => (status === "all" ? true : b.status === status))
      .filter((b) => `${b.buyerName} ${b.unitName} ${b.siteName}`.toLowerCase().includes(search.toLowerCase()))
    const cmp: Record<string, (a: Booking, b: Booking) => number> = {
      "date-desc": (a, b) => b.bookingDate.localeCompare(a.bookingDate),
      "value-desc": (a, b) => b.totalPrice - a.totalPrice,
      buyer: (a, b) => a.buyerName.localeCompare(b.buyerName),
    }
    return [...list].sort(cmp[sort])
  }, [bookings, status, search, sort])
  const { slice, page, pages, setPage } = usePaged(rows, 8)

  const stageTag = (b: Booking) => {
    const e = extOf(b.id)
    return b.status === "active" ? <Tag color="yellow">{e ? STAGE_LABEL[e.stage] : "Active"}</Tag> : <Tag>{b.status}</Tag>
  }
  const nextLabel = (b: Booking) => {
    const e = extOf(b.id)
    return !e || e.stage === "reservation" ? "Sign SPA" : e.stage === "agreement" ? "Start payments" : "Complete sale"
  }
  const agentName = (b: Booking) => agents.find((a) => a.id === extOf(b.id)?.agentId)?.name ?? "Direct"
  const quoteFor = (b: Booking) => setQuote(units.find((u) => u.id === extOf(b.id)?.unitId || u.name === b.unitName) ?? null)

  const actions = (b: Booking) => (
    <div className="flex flex-wrap gap-1">
      {allow("sales", "edit") && b.status === "active" && <Button size="small" variant="secondary" onClick={() => advanceBooking(b)}>{nextLabel(b)}</Button>}
      <Button size="small" variant="ghost" onClick={() => quoteFor(b)}>Quote</Button>
      {allow("sales", "edit") && b.status === "active" && <Button size="small" variant="ghost" onClick={() => setCancelTarget(b)}>Cancel</Button>}
      {allow("sales", "delete") && b.status !== "active" && <Button size="small" variant="ghost" onClick={() => setDelTarget(b)}>Delete</Button>}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        search={search} onSearch={(v) => { setSearch(v); setPage(1) }} placeholder="Search buyer or unit"
        actions={
          <>
            <Button variant="secondary" onClick={() => downloadCsv("bookings.csv", [["ID", "Buyer", "Unit", "Date", "Total", "Paid", "Status"], ...rows.map((b) => [b.id, b.buyerName, b.unitName, b.bookingDate, b.totalPrice, paidOf(b.id), b.status])])}>Export</Button>
            {allow("sales", "create") && <Button leadingIcon={RiAddLine} onClick={() => setNewOpen(true)}>New booking</Button>}
          </>
        }
      >
        <SelectBox label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "completed", label: "Completed" }, { value: "cancelled", label: "Cancelled" }]} />
        <SelectBox label="Sort" value={sort} onChange={setSort} options={[{ value: "date-desc", label: "Newest" }, { value: "value-desc", label: "Highest value" }, { value: "buyer", label: "Buyer name" }]} />
      </Toolbar>

      {!ready ? <ListSkeleton /> : rows.length === 0 ? (
        <EmptyBlock icon={RiFileList3Line} title="No bookings found" description="Reserve a unit to start the reservation, agreement and payment flow." action={allow("sales", "create") ? <Button leadingIcon={RiAddLine} onClick={() => setNewOpen(true)}>New booking</Button> : undefined} />
      ) : (
        <>
          <ResponsiveList
            label="Bookings"
            rows={slice}
            columns={[
              { key: "buyer", header: "Buyer", cell: (b) => <span><span className="block text-body-medium text-text-primary">{b.buyerName}</span><span className="text-caption-1-medium text-text-secondary">{b.buyerEmail}</span></span> },
              { key: "unit", header: "Unit", cell: (b) => b.unitName },
              { key: "date", header: "Date", cell: (b) => fmtDate(b.bookingDate) },
              { key: "total", header: "Total / paid", cell: (b) => `${fmtMoney(b.totalPrice)} / ${Math.round((paidOf(b.id) / (b.totalPrice || 1)) * 100)}%` },
              { key: "agent", header: "Agent", cell: agentName },
              { key: "stage", header: "Stage", cell: stageTag },
              { key: "a", header: "Actions", cell: actions },
            ]}
            card={(b) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-body-medium text-text-primary">{b.buyerName}</p>
                    <p className="truncate text-body-regular text-text-secondary">{b.unitName}</p>
                  </div>
                  {stageTag(b)}
                </div>
                <p className="text-body-regular text-text-secondary">{fmtMoney(b.totalPrice)} · {fmtMoney(paidOf(b.id))} paid · {agentName(b)}</p>
                {actions(b)}
              </div>
            )}
          />
          <Pager page={page} pages={pages} onChange={setPage} />
        </>
      )}
      <p className="text-body-regular text-text-secondary">
        Manage payments on the <Link className="underline" href="/sales/installments">installments</Link> page.
      </p>

      <NewBookingDialog isOpen={newOpen} onOpenChange={setNewOpen} unitId={searchParams.get("unit") ?? undefined} />
      <QuotationDialog unit={quote} isOpen={!!quote} onOpenChange={(o) => !o && setQuote(null)} buyerName="" />
      <AlertDialog isOpen={!!cancelTarget} onOpenChange={(o) => !o && setCancelTarget(null)} title="Cancel this booking?" description="The unit is released and unpaid instalments are cancelled." confirmLabel="Cancel booking" onConfirm={() => { if (cancelTarget) cancelBooking(cancelTarget) }} />
      <ConfirmDelete isOpen={!!delTarget} onOpenChange={(o) => !o && setDelTarget(null)} subject={`booking ${delTarget?.id ?? ""}`} onConfirm={() => delTarget && removeWithUndo(useBookings, delTarget.id, "Booking")} />
    </div>
  )
}

export function BookingList() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <BookingListInner />
    </Suspense>
  )
}

