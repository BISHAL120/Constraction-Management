"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiTeamLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useBookings } from "@/lib/store"
import { useAgents, useBookingExt } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import type { Agent } from "@/types/commercial-ext"
import { fmtMoney } from "@/features/commercial/lib"
import { Card, EmptyBlock, FInput, FNumber, FSelect, FormDialog, ResponsiveList, SectionTitle, Tag } from "@/features/commercial/ui"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
  agency: z.string().min(1, "Agency is required"),
  commissionRate: z.number().min(0).max(10, "Max 10%"),
  status: z.string(),
})
type Values = z.infer<typeof schema>
const EMPTY: Values = { name: "", phone: "", email: "", agency: "", commissionRate: 1.5, status: "active" }

export function AgentsPanel() {
  const { items: agents, add, update } = useAgents()
  const exts = useBookingExt()
  const bookings = useBookings((s) => s.items)
  const allow = useCan()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Agent | null>(null)
  const [deleting, setDeleting] = useState<Agent | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY })
  useEffect(() => {
    if (formOpen) form.reset(editing ? { ...editing } : EMPTY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOpen, editing])

  /** Commission ledger derived from non-cancelled bookings. */
  const ledger = useMemo(
    () =>
      exts.items
        .map((e) => ({ ext: e, booking: bookings.find((b) => b.id === e.id), agent: agents.find((a) => a.id === e.agentId) }))
        .filter((x) => x.booking && x.agent && x.booking.status !== "cancelled")
        .map((x) => ({ id: x.ext.id, buyer: x.booking!.buyerName, unit: x.booking!.unitName, agent: x.agent!, amount: Math.round((x.booking!.totalPrice * x.agent!.commissionRate) / 100), paid: !!x.ext.commissionPaid, total: x.booking!.totalPrice })),
    [exts.items, bookings, agents],
  )
  const perAgent = (id: string) => {
    const mine = ledger.filter((l) => l.agent.id === id)
    return { deals: mine.length, sales: mine.reduce((a, l) => a + l.total, 0), earned: mine.reduce((a, l) => a + l.amount, 0), paid: mine.filter((l) => l.paid).reduce((a, l) => a + l.amount, 0) }
  }

  const save = form.handleSubmit((v) => {
    const data = { ...v, status: v.status as Agent["status"] }
    if (editing) { update(editing.id, data); toast.success("Agent updated") } else { add(data); toast.success("Agent added") }
    setFormOpen(false)
  })

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Card>
        <SectionTitle title="Agents and brokers" action={allow("sales", "create") && <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>Add agent</Button>} />
        {agents.length === 0 ? (
          <EmptyBlock icon={RiTeamLine} title="No agents" />
        ) : (
          <ResponsiveList
            label="Agents"
            rows={agents}
            columns={[
              { key: "n", header: "Agent", cell: (a) => <span><span className="block text-body-medium text-text-primary">{a.name}</span><span className="text-caption-1-medium text-text-secondary">{a.agency}</span></span> },
              { key: "rate", header: "Rate", cell: (a) => `${a.commissionRate}%` },
              { key: "deals", header: "Deals", cell: (a) => perAgent(a.id).deals },
              { key: "sales", header: "Sales value", cell: (a) => fmtMoney(perAgent(a.id).sales) },
              { key: "earned", header: "Commission", cell: (a) => fmtMoney(perAgent(a.id).earned) },
              { key: "due", header: "Unpaid", cell: (a) => fmtMoney(perAgent(a.id).earned - perAgent(a.id).paid) },
              { key: "s", header: "Status", cell: (a) => <Tag>{a.status}</Tag> },
              { key: "x", header: "", cell: (a) => allow("sales", "edit") && (
                <div className="flex gap-1">
                  <Button size="small" variant="ghost" onClick={() => { setEditing(a); setFormOpen(true) }}>Edit</Button>
                  {allow("sales", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(a)}>Delete</Button>}
                </div>
              ) },
            ]}
            card={(a) => {
              const p = perAgent(a.id)
              return (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between"><span className="text-body-medium text-text-primary">{a.name}</span><Tag>{a.status}</Tag></div>
                  <p className="text-body-regular text-text-secondary">{a.agency} · {a.commissionRate}% · {p.deals} deals</p>
                  <p className="text-body-regular text-text-secondary">Commission {fmtMoney(p.earned)} ({fmtMoney(p.earned - p.paid)} unpaid)</p>
                  {allow("sales", "edit") && <div className="flex gap-2"><Button size="small" variant="secondary" onClick={() => { setEditing(a); setFormOpen(true) }}>Edit</Button><Button size="small" variant="ghost" onClick={() => setDeleting(a)}>Delete</Button></div>}
                </div>
              )
            }}
          />
        )}
      </Card>

      <Card>
        <SectionTitle title="Commission ledger" hint="Commission = net sale price x agent rate." />
        {ledger.length === 0 ? (
          <EmptyBlock title="No commissionable bookings" description="Assign an agent when creating a booking." />
        ) : (
          <ResponsiveList
            label="Commission ledger"
            rows={ledger}
            columns={[
              { key: "b", header: "Booking", cell: (l) => `${l.id} · ${l.buyer}` },
              { key: "u", header: "Unit", cell: (l) => l.unit },
              { key: "a", header: "Agent", cell: (l) => l.agent.name },
              { key: "c", header: "Commission", cell: (l) => fmtMoney(l.amount) },
              { key: "p", header: "Status", cell: (l) => <Tag color={l.paid ? "lime" : "yellow"}>{l.paid ? "Paid" : "Pending"}</Tag> },
              { key: "x", header: "", cell: (l) => allow("sales", "approve") && (
                <Button size="small" variant="secondary" onClick={() => { exts.update(l.id, { commissionPaid: !l.paid }); toast.success(l.paid ? "Marked unpaid" : "Commission marked paid") }}>{l.paid ? "Undo" : "Mark paid"}</Button>
              ) },
            ]}
            card={(l) => (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between"><span className="text-body-medium text-text-primary">{l.buyer}</span><Tag color={l.paid ? "lime" : "yellow"}>{l.paid ? "Paid" : "Pending"}</Tag></div>
                <p className="text-body-regular text-text-secondary">{l.agent.name} · {fmtMoney(l.amount)}</p>
                {allow("sales", "approve") && <Button size="small" variant="secondary" onClick={() => { exts.update(l.id, { commissionPaid: !l.paid }); toast.success(l.paid ? "Marked unpaid" : "Commission marked paid") }}>{l.paid ? "Undo" : "Mark paid"}</Button>}
              </div>
            )}
          />
        )}
      </Card>

      <FormDialog isOpen={formOpen} onOpenChange={setFormOpen} title={editing ? "Edit agent" : "Add agent"} onSubmit={save}>
        <FInput control={form.control} name="name" label="Name" />
        <FInput control={form.control} name="agency" label="Agency" />
        <FInput control={form.control} name="phone" label="Phone" type="tel" />
        <FInput control={form.control} name="email" label="Email" type="email" />
        <FNumber control={form.control} name="commissionRate" label="Commission rate (%)" step={0.25} />
        <FSelect control={form.control} name="status" label="Status" options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`agent ${deleting?.name ?? ""}`} onConfirm={() => deleting && removeWithUndo(useAgents, deleting.id, "Agent")} />
    </div>
  )
}
