"use client"

import { useMemo, useState } from "react"
import { z } from "zod"
import { RiAddLine, RiAlarmWarningLine, RiCheckboxCircleLine, RiImageLine, RiMapPinLine, RiSearchEyeLine, RiToolsLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useProjects } from "@/lib/store"
import { useSnagsX } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { SnagX } from "@/types/ops-ext"
import { addDaysISO, daysUntil, fmtDate, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FSelect, FTextarea, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useActor, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { Card, CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { UploadPicker } from "@/features/documents/upload-fields"
import { severityTone, snagTone } from "./utils"

const SEVERITIES = ["minor", "major", "critical"]
const schema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(3, "Describe the defect"),
  severity: z.string().min(1),
  siteName: z.string().min(1, "Choose a site"),
  projectName: z.string().min(1, "Choose a project"),
  location: z.string().min(2, "Where is it? e.g. Block A, level 5, near lift"),
  reportedBy: z.string().min(2, "Reporter is required"),
  assignedTo: z.string().min(2, "Assign someone"),
  deadline: z.string().min(1, "Deadline is required"),
  photo: z.string().optional(),
})
type Form = z.infer<typeof schema>
const empty: Form = { title: "", description: "", severity: "minor", siteName: "", projectName: "", location: "", reportedBy: "", assignedTo: "", deadline: addDaysISO(todayISO(), 7), photo: "" }
const noteSchema = z.object({ note: z.string().min(3, "Add a note") })

export function SnagsView() {
  const ready = useReady()
  const can = useCan()
  const actor = useActor()
  const { items, add, update } = useSnagsX()
  const projects = useProjects((s) => s.items)
  const sites = useSiteOptions()
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<SnagX | null>(null)
  const [noteMode, setNoteMode] = useState<"close" | "fail" | null>(null)
  const dlg = useFormDialog(schema, empty)
  const note = useFormDialog(noteSchema, { note: "" })
  const siteWatch = dlg.form.watch("siteName")
  const projectOpts = useMemo(() => projects.filter((p) => !siteWatch || p.siteName === siteWatch).map((p) => ({ value: p.name, label: p.name })), [projects, siteWatch])
  const people = useMemo(() => Array.from(new Set(items.map((s) => s.assignedTo))), [items])
  const current = items.find((s) => s.id === openId) ?? null

  const list = useList<SnagX>({
    items,
    search: (s, q) => includesText([s.title, s.description, s.location, s.assignedTo, s.siteName, s.id], q),
    filters: { status: (s, v) => s.status === v, severity: (s, v) => s.severity === v, site: (s, v) => s.siteName === v, assignee: (s, v) => s.assignedTo === v },
    sorters: { date: (a, b) => b.reportedDate.localeCompare(a.reportedDate), severity: (a, b) => SEVERITIES.indexOf(b.severity) - SEVERITIES.indexOf(a.severity), deadline: (a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999") },
    defaultSort: "severity",
  })
  const stats = useMemo(() => ({
    open: items.filter((s) => s.status === "open" || s.status === "in-progress").length,
    critical: items.filter((s) => s.severity === "critical" && s.status !== "closed").length,
    reinspect: items.filter((s) => s.reinspection === "requested").length,
    closed: items.filter((s) => s.status === "closed").length,
  }), [items])

  const log = (s: SnagX, text: string, patch: Partial<SnagX> = {}) => update(s.id, { ...patch, history: [...(s.history ?? []), { at: todayISO(), by: actor, text }] })

  function save(v: Form) {
    const { photo, ...rest } = v
    const data = { ...rest, severity: v.severity as SnagX["severity"], photos: photo ? [photo] : [] }
    if (dlg.editId) { update(dlg.editId, data); notifySaved("Snag") } else {
      add({ ...data, status: "open", reportedDate: todayISO(), reinspection: "none", history: [{ at: todayISO(), by: v.reportedBy, text: "Snag reported" }] })
      notifyCreated("Snag")
    }
  }

  function finishNote(v: { note: string }) {
    if (!current) return
    if (noteMode === "close") { log(current, `Closed out: ${v.note}`, { status: "closed", closeNote: v.note, resolvedDate: current.resolvedDate ?? todayISO() }); toast.success("Snag closed out") }
    else { log(current, `Re-inspection failed: ${v.note}`, { status: "in-progress", reinspection: "failed" }); toast.info("Sent back to the assignee") }
  }

  const overdue = (s: SnagX) => s.deadline && s.status !== "closed" && daysUntil(s.deadline) < 0

  const Menu = ({ s }: { s: SnagX }) => (
    <RowMenu label={`Actions for ${s.title}`} actions={[
      { label: "Open", onClick: () => setOpenId(s.id) },
      { label: "Edit", onClick: () => dlg.openEdit({ title: s.title, description: s.description, severity: s.severity, siteName: s.siteName, projectName: s.projectName, location: s.location ?? "", reportedBy: s.reportedBy, assignedTo: s.assignedTo, deadline: s.deadline ?? "", photo: s.photos?.[0] ?? "" }, s.id), hidden: !can("tasks", "edit") },
      { label: "Delete", danger: true, onClick: () => setDeleting(s), hidden: !can("tasks", "delete") },
    ]} />
  )

  return (
    <Page title="Snagging" description="Defects with location, photo, assignee and deadline, through re-inspection to close-out." actions={can("tasks", "create") ? <Button leadingIcon={RiAddLine} onClick={() => dlg.openNew({ reportedBy: actor })}>Report snag</Button> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Open snags" value={stats.open} icon={RiToolsLine} />
          <Kpi label="Critical, not closed" value={stats.critical} icon={RiAlarmWarningLine} tone={stats.critical ? "danger" : "default"} />
          <Kpi label="Awaiting re-inspection" value={stats.reinspect} icon={RiSearchEyeLine} />
          <Kpi label="Closed out" value={stats.closed} icon={RiCheckboxCircleLine} />
        </KpiGrid>
      )}
      <Toolbar q={list.q} onQ={list.setQ} placeholder="Search snags, location">
        <FilterSelect label="Status" value={list.filterValues.status ?? "all"} onChange={(v) => list.setFilter("status", v)} options={opt(["open", "in-progress", "resolved", "closed"])} />
        <FilterSelect label="Severity" value={list.filterValues.severity ?? "all"} onChange={(v) => list.setFilter("severity", v)} options={opt(SEVERITIES)} />
        <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
        <FilterSelect label="Assignee" value={list.filterValues.assignee ?? "all"} onChange={(v) => list.setFilter("assignee", v)} options={opt(people)} />
        <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "severity", label: "Severity" }, { value: "deadline", label: "Deadline" }, { value: "date", label: "Newest" }]} />
      </Toolbar>
      {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No snags match" : "No snags reported"} action={can("tasks", "create") ? { label: "Report snag", onClick: () => dlg.openNew({ reportedBy: actor }) } : undefined} /> : (
        <>
          <ResponsiveTable
            label="Snags"
            rows={list.rows}
            rowKey={(s) => s.id}
            onRowClick={(s) => setOpenId(s.id)}
            columns={[
              { key: "t", header: "Snag", cell: (s) => <div className="min-w-0"><div className="text-body-medium text-text-primary">{s.title}</div><div className="text-caption-1-medium text-text-tertiary">{s.id} · {s.siteName}{s.location ? ` · ${s.location}` : ""}</div></div> },
              { key: "sev", header: "Severity", cell: (s) => <Tag tone={severityTone[s.severity]}>{s.severity}</Tag> },
              { key: "a", header: "Assignee", cell: (s) => s.assignedTo },
              { key: "d", header: "Deadline", cell: (s) => <span className="flex items-center gap-1">{fmtDate(s.deadline)} {overdue(s) ? <Tag tone="danger">overdue</Tag> : null}</span> },
              { key: "s", header: "Status", cell: (s) => <div className="flex flex-wrap gap-1"><Tag tone={snagTone[s.status]}>{s.status}</Tag>{s.reinspection === "requested" ? <Tag tone="purple">re-inspect</Tag> : null}</div> },
              { key: "x", header: "", cell: (s) => <Menu s={s} /> },
            ]}
            card={(s) => (
              <div>
                <div className="mb-1 flex items-start justify-between gap-2"><button type="button" className="min-w-0 text-start" onClick={() => setOpenId(s.id)}><div className="text-body-medium text-text-primary">{s.title}</div><div className="text-caption-1-medium text-text-tertiary">{s.siteName}</div></button><Menu s={s} /></div>
                <div className="mb-1 flex flex-wrap gap-1"><Tag tone={severityTone[s.severity]}>{s.severity}</Tag><Tag tone={snagTone[s.status]}>{s.status}</Tag>{overdue(s) ? <Tag tone="danger">overdue</Tag> : null}</div>
                <CardRow label="Assignee">{s.assignedTo}</CardRow>
                <CardRow label="Deadline">{fmtDate(s.deadline)}</CardRow>
              </div>
            )}
          />
          <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
        </>
      )}

      <Modal isOpen={!!current} onOpenChange={(o) => !o && setOpenId(null)} size="lg">
        {({ close }) => current ? (
          <>
            <ModalHeader title={current.title} description={`${current.id} · ${current.siteName} · ${current.projectName}`} />
            <ModalBody>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2"><Tag tone={severityTone[current.severity]}>{current.severity}</Tag><Tag tone={snagTone[current.status]}>{current.status}</Tag>{current.reinspection && current.reinspection !== "none" ? <Tag tone="purple">re-inspection {current.reinspection}</Tag> : null}</div>
                <p className="text-body-regular text-text-secondary">{current.description}</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Card title="Location">
                    <div className="flex aspect-video items-center justify-center rounded-xl bg-background-tertiary-default text-text-tertiary"><RiMapPinLine className="size-8" aria-hidden /></div>
                    <p className="mt-2 text-body-regular">{current.location || "No location recorded"}</p>
                  </Card>
                  <Card title="Photo">
                    {current.photos?.length ? current.photos.map((p) => <div key={p} className="flex aspect-video flex-col items-center justify-center gap-1 rounded-xl bg-background-tertiary-default text-text-tertiary" role="img" aria-label={`Photo placeholder ${p}`}><RiImageLine className="size-8" aria-hidden /><span className="text-caption-1-medium">{p}</span></div>) : <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-border-button-default text-caption-1-medium text-text-tertiary">No photo attached</div>}
                  </Card>
                </div>
                <div><CardRow label="Reported by">{current.reportedBy} on {fmtDate(current.reportedDate)}</CardRow><CardRow label="Assigned to">{current.assignedTo}</CardRow><CardRow label="Deadline">{fmtDate(current.deadline)}</CardRow>{current.closeNote ? <CardRow label="Close-out note">{current.closeNote}</CardRow> : null}</div>
                <div>
                  <h3 className="mb-2 text-body-medium text-text-primary">History</h3>
                  <ol className="flex flex-col gap-2 border-s border-separator-border ps-4">
                    {(current.history ?? [{ at: current.reportedDate, by: current.reportedBy, text: "Snag reported" }]).map((h, i) => <li key={i} className="text-body-regular text-text-secondary"><span className="text-text-primary">{h.text}</span> · {h.by} · {fmtDate(h.at)}</li>)}
                  </ol>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={close}>Close</Button>
              {can("tasks", "edit") && current.status === "open" ? <Button onClick={() => log(current, "Work started", { status: "in-progress" })}>Start work</Button> : null}
              {can("tasks", "edit") && current.status === "in-progress" ? <Button onClick={() => log(current, "Marked resolved by assignee", { status: "resolved", resolvedDate: todayISO(), reinspection: "none" })}>Mark resolved</Button> : null}
              {can("tasks", "edit") && current.status === "resolved" && current.reinspection !== "requested" ? <Button onClick={() => log(current, "Re-inspection requested", { reinspection: "requested" })}>Request re-inspection</Button> : null}
              {can("tasks", "approve") && current.status === "resolved" && current.reinspection === "requested" ? (
                <>
                  <Button variant="secondary" onClick={() => { setNoteMode("fail"); note.openNew() }}>Fail</Button>
                  <Button onClick={() => { log(current, "Re-inspection passed", { reinspection: "passed" }); toast.success("Re-inspection passed", { description: "You can now close out the snag." }) }}>Pass</Button>
                </>
              ) : null}
              {can("tasks", "approve") && current.status === "resolved" && (current.reinspection === "passed" || current.severity === "minor") ? <Button onClick={() => { setNoteMode("close"); note.openNew() }}>Close out</Button> : null}
            </ModalFooter>
          </>
        ) : <div />}
      </Modal>

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit snag" : "Report snag"} size="lg" form={dlg.form} onValid={save}>
        <FInput form={dlg.form} name="title" label="Title" wide />
        <FTextarea form={dlg.form} name="description" label="Description" />
        <FSelect form={dlg.form} name="severity" label="Severity" options={opt(SEVERITIES)} />
        <FSelect form={dlg.form} name="siteName" label="Site" options={sites} />
        <FSelect form={dlg.form} name="projectName" label="Project" options={projectOpts} />
        <FInput form={dlg.form} name="location" label="Location (drawing / area)" />
        <FInput form={dlg.form} name="reportedBy" label="Reported by" />
        <FInput form={dlg.form} name="assignedTo" label="Assigned to" />
        <FDate form={dlg.form} name="deadline" label="Deadline" wide />
        <UploadPicker onFile={(f) => dlg.form.setValue("photo", f.name)} />
      </FormDialog>
      <FormDialog isOpen={note.isOpen} onOpenChange={note.setOpen} size="sm" title={noteMode === "close" ? "Close out snag" : "Re-inspection failed"} form={note.form} onValid={finishNote} submitLabel={noteMode === "close" ? "Close out" : "Send back"}>
        <FTextarea form={note.form} name="note" label={noteMode === "close" ? "Close-out note" : "What still needs fixing?"} />
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.title ?? "snag"} onConfirm={() => deleting && removeWithUndo(useSnagsX, deleting.id, "Snag")} />
    </Page>
  )
}
