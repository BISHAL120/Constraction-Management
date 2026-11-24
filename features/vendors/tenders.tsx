"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, removeWithUndo } from "@/lib/crud"
import { useVendorContracts, useVendors } from "@/lib/store"
import { useContractLifecycles, useTenders, useVendorProfiles } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { Tender } from "@/types/ops-ext"
import { addDaysISO, fmtDate, fmtMoney, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FSelect, FTextarea, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { Card, CardRow, Empty, FilterSelect, ListSkeleton, Pager, ResponsiveTable, RowMenu, Tag, Toolbar, useReady, type Tone } from "@/features/ops-kit/ui"

const tone: Record<Tender["status"], Tone> = { open: "info", closed: "warning", awarded: "success", cancelled: "danger" }

const tenderSchema = z.object({
  title: z.string().min(3, "Title is required"),
  scope: z.string().min(5, "Describe the scope"),
  siteName: z.string().min(1, "Choose a site"),
  closingDate: z.string().min(1, "Closing date is required"),
})
const bidSchema = z.object({
  vendorName: z.string().min(1, "Choose a vendor"),
  amount: z.number().positive("Bid must be above 0"),
  durationDays: z.number().positive("Duration is required"),
  technicalScore: z.number().min(0).max(100),
  note: z.string().optional(),
})
const inviteSchema = z.object({ vendorName: z.string().min(1, "Choose a vendor") })

/** Weighted score: 60% price (lowest bid = full marks) and 40% technical. */
function scored(t: Tender) {
  const low = t.bids.length ? Math.min(...t.bids.map((b) => b.amount)) : 0
  return t.bids.map((b) => ({ ...b, score: Math.round((low / b.amount) * 60 + b.technicalScore * 0.4) })).sort((a, b) => b.score - a.score)
}

export function TendersView() {
  const ready = useReady()
  const can = useCan()
  const sites = useSiteOptions()
  const tenders = useTenders()
  const vendors = useVendors((s) => s.items)
  const profiles = useVendorProfiles((s) => s.items)
  const contracts = useVendorContracts()
  const lifecycles = useContractLifecycles()
  const [target, setTarget] = useState<Tender | null>(null)
  const [deleting, setDeleting] = useState<Tender | null>(null)
  const tender = useFormDialog(tenderSchema, { title: "", scope: "", siteName: "", closingDate: addDaysISO(todayISO(), 14) })
  const bid = useFormDialog(bidSchema, { vendorName: "", amount: 0, durationDays: 90, technicalScore: 75, note: "" })
  const invite = useFormDialog(inviteSchema, { vendorName: "" })

  const list = useList<Tender>({
    items: tenders.items,
    search: (t, q) => includesText([t.title, t.siteName, t.scope], q),
    filters: { status: (t, s) => t.status === s },
    sorters: { closing: (a, b) => b.closingDate.localeCompare(a.closingDate) },
    defaultSort: "closing",
    pageSize: 5,
  })
  const eligible = useMemo(() => vendors.filter((v) => v.status === "active" && !profiles.find((p) => p.id === v.id)?.blacklisted).map((v) => ({ value: v.name, label: v.name })), [vendors, profiles])

  function award(t: Tender, vendorName: string, amount: number, durationDays: number) {
    const contract = contracts.add({ vendorName, siteName: t.siteName, projectName: t.title, value: amount, startDate: todayISO(), endDate: addDaysISO(todayISO(), durationDays), status: "active", description: t.scope })
    lifecycles.add({ id: contract.id, stage: "draft", retentionPct: 5, schedule: [{ id: `${contract.id}-m1`, label: "Mobilisation (30%)", dueDate: addDaysISO(todayISO(), 14), amount: Math.round(amount * 0.3), paid: false }, { id: `${contract.id}-m2`, label: "Completion (70%)", dueDate: addDaysISO(todayISO(), durationDays), amount: amount - Math.round(amount * 0.3), paid: false }] })
    tenders.update(t.id, { status: "awarded", awardedTo: vendorName, contractId: contract.id })
    toast.success(`Tender awarded to ${vendorName}`, { description: `Draft contract ${contract.id} created.` })
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search tenders" trailing={can("vendors", "create") ? <Button leadingIcon={RiAddLine} onClick={() => tender.openNew()}>New tender</Button> : null}>
        <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={["open", "closed", "awarded", "cancelled"].map((s) => ({ value: s, label: s }))} />
      </Toolbar>
      {!ready ? <ListSkeleton rows={2} /> : list.total === 0 ? <Empty title={list.hasFilters ? "No tenders match" : "No tenders yet"} description="Invite vendors, collect bids, compare and award." action={can("vendors", "create") ? { label: "New tender", onClick: () => tender.openNew() } : undefined} /> : (
        <>
          {list.rows.map((t) => {
            const bids = scored(t)
            const low = bids.length ? Math.min(...bids.map((b) => b.amount)) : 0
            return (
              <Card
                key={t.id}
                title={t.title}
                actions={
                  <div className="flex items-center gap-2">
                    <Tag tone={tone[t.status]}>{t.status}</Tag>
                    <RowMenu actions={[
                      { label: "Invite vendor", onClick: () => { setTarget(t); invite.openNew() }, hidden: t.status === "awarded" || !can("vendors", "edit") },
                      { label: "Record bid", onClick: () => { setTarget(t); bid.openNew() }, hidden: t.status === "awarded" || t.status === "cancelled" || !can("vendors", "edit") },
                      { label: "Close bidding", onClick: () => tenders.update(t.id, { status: "closed" }), hidden: t.status !== "open" || !can("vendors", "edit") },
                      { label: "Cancel tender", onClick: () => tenders.update(t.id, { status: "cancelled" }), hidden: t.status === "awarded" || t.status === "cancelled" || !can("vendors", "edit") },
                      { label: "Delete", danger: true, onClick: () => setDeleting(t), hidden: !can("vendors", "delete") },
                    ]} />
                  </div>
                }
              >
                <p className="text-body-regular text-text-secondary">{t.scope}</p>
                <p className="mb-3 mt-1 text-caption-1-medium text-text-tertiary">{t.id} · {t.siteName} · closes {fmtDate(t.closingDate)}</p>
                <div className="mb-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-caption-1-medium text-text-tertiary">Invited:</span>
                  {t.invited.map((v) => <Tag key={v} tone={t.bids.some((b) => b.vendorName === v) ? "success" : "neutral"}>{v}{t.bids.some((b) => b.vendorName === v) ? " (bid in)" : ""}</Tag>)}
                </div>
                {bids.length === 0 ? <p className="text-body-regular text-text-tertiary">No bids received yet.</p> : (
                  <ResponsiveTable
                    label={`Bids for ${t.title}`}
                    rows={bids}
                    rowKey={(b) => b.vendorName}
                    columns={[
                      { key: "v", header: "Vendor", cell: (b) => <span className="text-body-medium">{b.vendorName}</span> },
                      { key: "a", header: "Bid", cell: (b) => <span>{fmtMoney(b.amount)} {b.amount === low ? <Tag tone="success">Lowest</Tag> : null}</span> },
                      { key: "d", header: "Duration", cell: (b) => `${b.durationDays} days` },
                      { key: "t", header: "Technical", cell: (b) => `${b.technicalScore}/100` },
                      { key: "s", header: "Weighted score", cell: (b) => <span className="text-body-medium">{b.score}</span> },
                      { key: "x", header: "", cell: (b) => t.awardedTo === b.vendorName ? <Tag tone="success">Awarded</Tag> : (t.status === "open" || t.status === "closed") && can("vendors", "approve") ? <Button size="small" variant="secondary" onClick={() => award(t, b.vendorName, b.amount, b.durationDays)}>Award</Button> : null },
                    ]}
                    card={(b) => (
                      <div>
                        <div className="mb-1 text-body-medium text-text-primary">{b.vendorName}</div>
                        <CardRow label="Bid">{fmtMoney(b.amount)}</CardRow>
                        <CardRow label="Duration">{b.durationDays} days</CardRow>
                        <CardRow label="Weighted score">{b.score}</CardRow>
                        {t.awardedTo === b.vendorName ? <Tag tone="success">Awarded</Tag> : (t.status === "open" || t.status === "closed") && can("vendors", "approve") ? <Button className="mt-2 w-full" size="small" variant="secondary" onClick={() => award(t, b.vendorName, b.amount, b.durationDays)}>Award</Button> : null}
                      </div>
                    )}
                  />
                )}
              </Card>
            )
          })}
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <FormDialog isOpen={tender.isOpen} onOpenChange={tender.setOpen} title="New tender" form={tender.form} onValid={(v) => { tenders.add({ ...v, status: "open", invited: [], bids: [] }); notifyCreated("Tender") }}>
        <FInput form={tender.form} name="title" label="Title" wide />
        <FTextarea form={tender.form} name="scope" label="Scope of works" />
        <FSelect form={tender.form} name="siteName" label="Site" options={sites} />
        <FDate form={tender.form} name="closingDate" label="Closing date" />
      </FormDialog>
      <FormDialog isOpen={invite.isOpen} onOpenChange={invite.setOpen} size="sm" title="Invite vendor" description={target?.title} form={invite.form} onValid={(v) => { if (target && !target.invited.includes(v.vendorName)) { tenders.update(target.id, { invited: [...target.invited, v.vendorName] }); toast.success("Invitation sent", { description: v.vendorName }) } }} submitLabel="Send invitation">
        <FSelect form={invite.form} name="vendorName" label="Vendor" options={eligible.filter((e) => !target?.invited.includes(e.value))} wide />
      </FormDialog>
      <FormDialog isOpen={bid.isOpen} onOpenChange={bid.setOpen} title="Record bid" description={target?.title} form={bid.form} onValid={(v) => { if (target) { tenders.update(target.id, { bids: [...target.bids.filter((b) => b.vendorName !== v.vendorName), v], invited: target.invited.includes(v.vendorName) ? target.invited : [...target.invited, v.vendorName] }); toast.success("Bid recorded") } }}>
        <FSelect form={bid.form} name="vendorName" label="Vendor" options={eligible} wide />
        <FNumber form={bid.form} name="amount" label="Bid amount" money />
        <FNumber form={bid.form} name="durationDays" label="Duration (days)" />
        <FNumber form={bid.form} name="technicalScore" label="Technical score (0-100)" max={100} />
        <FInput form={bid.form} name="note" label="Note" />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.title ?? "tender"} onConfirm={() => deleting && removeWithUndo(useTenders, deleting.id, "Tender")} />
    </div>
  )
}
