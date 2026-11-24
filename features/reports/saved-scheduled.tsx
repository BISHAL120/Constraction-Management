"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiAddLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Chip } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { FormDialog } from "@/features/organization/kit/form-dialog"
import { FormInput, FormSelect } from "@/features/organization/kit/form-fields"
import { ListTable, type ListColumn } from "@/features/organization/kit/list-table"
import { Panel } from "@/features/organization/kit/page-kit"
import { deleteAction, editAction, RowActions } from "@/features/organization/kit/row-actions"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useFormatDate } from "@/lib/format"
import { useSavedReports, useScheduledReports } from "@/lib/store/admin"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import type { ReportFilters, SavedReport, ScheduledReport } from "@/types/organization-ext"
import { findReport, REPORT_CATALOGUE } from "./catalogue"

const saveSchema = z.object({ name: z.string().min(2, "Give the report a name") })

export function SaveReportModal({
  isOpen,
  onOpenChange,
  reportType,
  filters,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  reportType: string
  filters: ReportFilters
}) {
  const add = useSavedReports((s) => s.add)
  const form = useForm<z.infer<typeof saveSchema>>({
    resolver: zodResolver(saveSchema),
    values: { name: findReport(reportType)?.name ?? "" },
  })
  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Save report"
      description="Keeps the report type and the current filters so you can reopen it in one click."
      size="sm"
      form={form}
      onValid={(v) => {
        add({ name: v.name, reportType, filters, createdAt: new Date().toISOString() })
        logAudit("create", "Saved report", v.name)
        notifyCreated("Saved report")
      }}
    >
      <FormInput control={form.control} name="name" label="Name" />
    </FormDialog>
  )
}

const schedSchema = z.object({
  name: z.string().min(2, "Name is required"),
  reportType: z.string().min(1),
  frequency: z.string().min(1),
  recipients: z
    .string()
    .min(3, "Add at least one recipient")
    .refine((v) => v.split(/[,;\s]+/).filter(Boolean).every((e) => /^\S+@\S+\.\S+$/.test(e)), "Use valid email addresses separated by commas"),
  format: z.string().min(1),
})
type SchedValues = z.infer<typeof schedSchema>

export function ScheduleModal({
  isOpen,
  onOpenChange,
  defaultType,
  editing,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  defaultType?: string
  editing?: ScheduledReport | null
}) {
  const { add, update } = useScheduledReports()
  const form = useForm<SchedValues>({
    resolver: zodResolver(schedSchema),
    values: editing
      ? { name: editing.name, reportType: editing.reportType, frequency: editing.frequency, recipients: editing.recipients, format: editing.format }
      : {
          name: defaultType ? `${findReport(defaultType)?.name ?? "Report"} (scheduled)` : "",
          reportType: defaultType ?? REPORT_CATALOGUE[0].slug,
          frequency: "weekly",
          recipients: "",
          format: "pdf",
        },
  })
  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={editing ? "Edit schedule" : "Schedule report"}
      description="Demo only. Reports are not actually emailed."
      form={form}
      onValid={(v) => {
        const data = {
          name: v.name,
          reportType: v.reportType,
          frequency: v.frequency as ScheduledReport["frequency"],
          recipients: v.recipients,
          format: v.format as ScheduledReport["format"],
        }
        if (editing) {
          update(editing.id, data)
          logAudit("update", "Scheduled report", v.name)
          notifySaved("Schedule")
        } else {
          add({ ...data, active: true })
          logAudit("create", "Scheduled report", v.name)
          notifyCreated("Schedule")
        }
      }}
    >
      <FormInput control={form.control} name="name" label="Name" />
      <FormSelect
        control={form.control}
        name="reportType"
        label="Report"
        options={REPORT_CATALOGUE.map((r) => ({ value: r.slug, label: r.name }))}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect
          control={form.control}
          name="frequency"
          label="Frequency"
          options={[
            { value: "daily", label: "Daily" },
            { value: "weekly", label: "Weekly (Mondays)" },
            { value: "monthly", label: "Monthly (1st)" },
          ]}
        />
        <FormSelect
          control={form.control}
          name="format"
          label="Format"
          options={[
            { value: "pdf", label: "PDF" },
            { value: "csv", label: "CSV" },
          ]}
        />
      </div>
      <FormInput control={form.control} name="recipients" label="Recipients" hint="Comma separated emails" placeholder="name@company.com" />
    </FormDialog>
  )
}

function filterSummary(f: ReportFilters) {
  const parts = [
    f.from || f.to ? `${f.from ?? "start"} to ${f.to ?? "today"}` : "",
    f.site ?? "",
    f.project ?? "",
  ].filter(Boolean)
  return parts.length ? parts.join(" · ") : "No filters"
}

export function SavedReportsPanel() {
  const items = useSavedReports((s) => s.items)
  const allow = useCan()
  const fmtDate = useFormatDate()
  const [deleting, setDeleting] = useState<SavedReport | null>(null)

  const columns = useMemo<ListColumn<SavedReport>[]>(
    () => [
      {
        id: "name",
        header: "Report",
        sortValue: (r) => r.name,
        render: (r) => (
          <Link href={`/reports/${r.reportType}?saved=${r.id}`} className="text-body-medium text-accent-600 hover:underline">
            {r.name}
          </Link>
        ),
      },
      { id: "type", header: "Type", sortValue: (r) => r.reportType, render: (r) => findReport(r.reportType)?.name ?? r.reportType },
      { id: "filters", header: "Filters", render: (r) => <span className="text-text-secondary">{filterSummary(r.filters)}</span> },
      { id: "created", header: "Saved", sortValue: (r) => r.createdAt, render: (r) => fmtDate(r.createdAt) },
    ],
    [fmtDate],
  )
  return (
    <Panel title="Saved reports" description="Open a report with its filters already applied.">
      <ListTable
        label="Saved reports"
        rows={items}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={6}
        emptyTitle="No saved reports"
        emptyDescription="Open a report, set filters and choose Save."
        actions={(r) => (
          <RowActions name={r.name} actions={[deleteAction(() => setDeleting(r), !allow("reports", "delete"))]} />
        )}
      />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`saved report ${deleting?.name ?? ""}`}
        onConfirm={() => deleting && removeWithUndo(useSavedReports, deleting.id, "Saved report")}
      />
    </Panel>
  )
}

export function ScheduledReportsPanel() {
  const { items, update } = useScheduledReports()
  const allow = useCan()
  const fmtDate = useFormatDate()
  const [editing, setEditing] = useState<ScheduledReport | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<ScheduledReport | null>(null)
  const canEdit = allow("reports", "edit")

  const columns = useMemo<ListColumn<ScheduledReport>[]>(
    () => [
      {
        id: "name",
        header: "Schedule",
        sortValue: (r) => r.name,
        render: (r) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body-medium text-text-primary">{r.name}</span>
            <span className="truncate text-caption-1-medium text-text-tertiary">{findReport(r.reportType)?.name}</span>
          </div>
        ),
      },
      { id: "freq", header: "Frequency", sortValue: (r) => r.frequency, render: (r) => <span className="capitalize">{r.frequency}</span> },
      { id: "format", header: "Format", render: (r) => <Chip variant="caption" color="soft">{r.format.toUpperCase()}</Chip> },
      { id: "to", header: "Recipients", render: (r) => <span className="break-all text-text-secondary">{r.recipients}</span> },
      { id: "last", header: "Last run", sortValue: (r) => r.lastRun ?? "", render: (r) => (r.lastRun ? fmtDate(r.lastRun, { time: true }) : "Never") },
      {
        id: "active",
        header: "Active",
        sortValue: (r) => Number(r.active),
        render: (r) => (
          <Switch
            size="sm"
            aria-label={`${r.name} active`}
            isSelected={r.active}
            isDisabled={!canEdit}
            onChange={(v) => update(r.id, { active: v })}
          />
        ),
      },
    ],
    [fmtDate, canEdit, update],
  )

  return (
    <Panel
      title="Scheduled reports"
      description="Mock schedules. Nothing is sent, but you can manage them like real ones."
      actions={
        allow("reports", "create") && (
          <Button
            size="small"
            leadingIcon={RiAddLine}
            onClick={() => {
              setEditing(null)
              setOpen(true)
            }}
          >
            New schedule
          </Button>
        )
      }
    >
      <ListTable
        label="Scheduled reports"
        rows={items}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={6}
        emptyTitle="No scheduled reports"
        emptyDescription="Schedule a report to get it on a regular basis."
        actions={(r) => (
          <RowActions
            name={r.name}
            actions={[
              editAction(() => {
                setEditing(r)
                setOpen(true)
              }, !canEdit),
              deleteAction(() => setDeleting(r), !allow("reports", "delete")),
            ]}
          />
        )}
      />
      <ScheduleModal isOpen={open} onOpenChange={setOpen} editing={editing} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`schedule ${deleting?.name ?? ""}`}
        onConfirm={() => deleting && removeWithUndo(useScheduledReports, deleting.id, "Schedule")}
      />
    </Panel>
  )
}
