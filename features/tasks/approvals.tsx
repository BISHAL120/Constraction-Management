"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiCheckLine, RiCloseLine, RiHistoryLine, RiTimeLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, removeWithUndo } from "@/lib/crud"
import { useApprovals, useTasks } from "@/lib/store"
import { useApprovalEvents } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { Approval } from "@/types/tasks"
import { fmtDate, includesText, todayISO } from "@/features/ops-kit/format"
import { FInput, FSelect, FTextarea, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useActor } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady, type Tone } from "@/features/ops-kit/ui"

const tone: Record<Approval["status"], Tone> = { pending: "warning", approved: "success", rejected: "danger" }
const requestSchema = z.object({ title: z.string().min(3, "Title is required"), taskId: z.string().min(1, "Link a task"), requestedBy: z.string().min(2, "Requester is required"), comment: z.string().optional() })
const decisionSchema = z.object({ comment: z.string().min(3, "A comment is required when deciding") })

export function ApprovalsView() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const approvals = useApprovals()
  const events = useApprovalEvents()
  const tasks = useTasks((s) => s.items)
  const [deciding, setDeciding] = useState<{ a: Approval; verdict: "approved" | "rejected" } | null>(null)
  const [history, setHistory] = useState<Approval | null>(null)
  const [deleting, setDeleting] = useState<Approval | null>(null)
  const req = useFormDialog(requestSchema, { title: "", taskId: "", requestedBy: "", comment: "" })
  const dec = useFormDialog(decisionSchema, { comment: "" })
  const taskOpts = useMemo(() => tasks.map((t) => ({ value: t.id, label: `${t.id} · ${t.title}` })), [tasks])

  const list = useList<Approval>({
    items: approvals.items,
    search: (a, q) => includesText([a.title, a.requestedBy, a.approvedBy, a.taskId, a.id], q),
    filters: { status: (a, v) => a.status === v },
    sorters: { date: (a, b) => b.requestDate.localeCompare(a.requestDate), title: (a, b) => a.title.localeCompare(b.title) },
    defaultSort: "date",
  })
  const stats = useMemo(() => ({ pending: approvals.items.filter((a) => a.status === "pending").length, approved: approvals.items.filter((a) => a.status === "approved").length, rejected: approvals.items.filter((a) => a.status === "rejected").length }), [approvals.items])

  function request(v: z.infer<typeof requestSchema>) {
    const a = approvals.add({ title: v.title, taskId: v.taskId, requestedBy: v.requestedBy, status: "pending", requestDate: todayISO() })
    events.add({ approvalId: a.id, action: "requested", by: v.requestedBy, at: todayISO(), comment: v.comment })
    notifyCreated("Approval request")
  }
  function decide(v: { comment: string }) {
    if (!deciding) return
    const { a, verdict } = deciding
    approvals.update(a.id, { status: verdict, approvedBy: actor, responseDate: todayISO(), comments: v.comment })
    events.add({ approvalId: a.id, action: verdict === "approved" ? "approved" : "rejected", by: actor, at: todayISO(), comment: v.comment })
    toast.success(`Request ${verdict}`)
  }

  const Actions = ({ a }: { a: Approval }) => (
    <div className="flex items-center gap-1">
      {a.status === "pending" && can("tasks", "approve") ? (
        <>
          <Button size="small" variant="secondary" leadingIcon={RiCheckLine} onClick={() => { setDeciding({ a, verdict: "approved" }); dec.openNew() }}>Approve</Button>
          <Button size="small" variant="ghost" leadingIcon={RiCloseLine} onClick={() => { setDeciding({ a, verdict: "rejected" }); dec.openNew() }}>Reject</Button>
        </>
      ) : null}
      <RowMenu label={`Actions for ${a.title}`} actions={[
        { label: "View history", onClick: () => setHistory(a) },
        { label: "Reopen as pending", onClick: () => { approvals.update(a.id, { status: "pending", approvedBy: undefined, responseDate: undefined }); events.add({ approvalId: a.id, action: "commented", by: actor, at: todayISO(), comment: "Reopened for review" }) }, hidden: a.status === "pending" || !can("tasks", "approve") },
        { label: "Delete", danger: true, onClick: () => setDeleting(a), hidden: !can("tasks", "delete") },
      ]} />
    </div>
  )

  const trail = history ? events.items.filter((e) => e.approvalId === history.id).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id)) : []

  return (
    <Page title="Approvals" description="Approve or reject requests with a comment. Every decision is kept in a history trail." actions={can("tasks", "create") ? <Button leadingIcon={RiAddLine} onClick={() => req.openNew({ requestedBy: actor })}>Request approval</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid cols={3}>
          <Kpi label="Pending" value={stats.pending} icon={RiTimeLine} tone={stats.pending ? "warning" : "default"} />
          <Kpi label="Approved" value={stats.approved} icon={RiCheckLine} />
          <Kpi label="Rejected" value={stats.rejected} icon={RiCloseLine} />
        </KpiGrid>
      )}
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search approvals">
        <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={opt(["pending", "approved", "rejected"])} />
        <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "date", label: "Newest" }, { value: "title", label: "Title" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No approvals match" : "No approval requests"} action={can("tasks", "create") ? { label: "Request approval", onClick: () => req.openNew({ requestedBy: actor }) } : undefined} /> : (
        <>
          <ResponsiveTable
            label="Approvals"
            rows={list.rows}
            rowKey={(a) => a.id}
            columns={[
              { key: "t", header: "Request", cell: (a) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{a.title}</div><div className="text-caption-1-medium text-text-tertiary">{a.id} · task {a.taskId}</div></div> },
              { key: "r", header: "Requested by", cell: (a) => <div><div>{a.requestedBy}</div><div className="text-caption-1-medium text-text-tertiary">{fmtDate(a.requestDate)}</div></div> },
              { key: "d", header: "Decision", cell: (a) => a.approvedBy ? <div><div>{a.approvedBy}</div><div className="text-caption-1-medium text-text-tertiary">{fmtDate(a.responseDate)}{a.comments ? ` · ${a.comments}` : ""}</div></div> : "-" },
              { key: "s", header: "Status", cell: (a) => <Tag tone={tone[a.status]}>{a.status}</Tag> },
              { key: "x", header: "", cell: (a) => <Actions a={a} /> },
            ]}
            card={(a) => (
              <div>
                <div className="mb-1 flex items-start justify-between gap-2"><div className="min-w-0"><div className="text-body-medium text-text-primary">{a.title}</div><div className="text-caption-1-medium text-text-tertiary">{a.id}</div></div><Tag tone={tone[a.status]}>{a.status}</Tag></div>
                <CardRow label="Requested by">{a.requestedBy}</CardRow>
                <CardRow label="Date">{fmtDate(a.requestDate)}</CardRow>
                {a.comments ? <CardRow label="Comment">{a.comments}</CardRow> : null}
                <div className="mt-2 flex justify-end"><Actions a={a} /></div>
              </div>
            )}
          />
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <FormDialog isOpen={req.isOpen} onOpenChange={req.setOpen} title="Request approval" form={req.form} onValid={request} submitLabel="Send request">
        <FInput form={req.form} name="title" label="What needs approval?" wide />
        <FSelect form={req.form} name="taskId" label="Linked task" options={taskOpts} wide />
        <FInput form={req.form} name="requestedBy" label="Requested by" wide />
        <FTextarea form={req.form} name="comment" label="Notes for the approver" />
      </FormDialog>
      <FormDialog isOpen={dec.isOpen} onOpenChange={dec.setOpen} size="sm" title={deciding?.verdict === "approved" ? "Approve request" : "Reject request"} description={deciding?.a.title} form={dec.form} onValid={decide} submitLabel={deciding?.verdict === "approved" ? "Approve" : "Reject"}>
        <FTextarea form={dec.form} name="comment" label="Comment" />
      </FormDialog>

      <Modal isOpen={!!history} onOpenChange={(o) => !o && setHistory(null)} size="md">
        {({ close }) => (
          <>
            <ModalHeader title="History trail" description={history?.title} icon={RiHistoryLine} />
            <ModalBody>
              <ol className="relative flex flex-col gap-4 border-s border-separator-border ps-5">
                {trail.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -start-[26px] top-1.5 size-2.5 rounded-full bg-accent-500" aria-hidden />
                    <div className="flex flex-wrap items-center gap-2"><Tag tone={e.action === "approved" ? "success" : e.action === "rejected" ? "danger" : e.action === "requested" ? "info" : "neutral"}>{e.action}</Tag><span className="text-body-medium text-text-primary">{e.by}</span><span className="text-caption-1-medium text-text-tertiary">{fmtDate(e.at)}</span></div>
                    {e.comment ? <p className="mt-1 text-body-regular text-text-secondary">{e.comment}</p> : null}
                  </li>
                ))}
              </ol>
            </ModalBody>
            <ModalFooter><Button variant="secondary" onClick={close}>Close</Button></ModalFooter>
          </>
        )}
      </Modal>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.title ?? "approval"} onConfirm={() => deleting && removeWithUndo(useApprovals, deleting.id, "Approval")} />
    </Page>
  )
}
