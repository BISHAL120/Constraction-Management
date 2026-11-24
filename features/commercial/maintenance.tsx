"use client"

import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiToolsLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useProperties } from "@/lib/store"
import { useMaintenanceRequests } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import type { MaintenanceRequest, MaintenanceStatus } from "@/types/commercial-ext"
import { fmtDate, todayISO } from "./lib"
import { EmptyBlock, FInput, FSelect, FTextarea, FormDialog, Pager, SelectBox, Tag, Toolbar, usePaged } from "./ui"

const FLOW: MaintenanceStatus[] = ["open", "assigned", "in-progress", "resolved"]
const schema = z.object({
  unitName: z.string().min(1, "Choose a unit"),
  title: z.string().min(3, "Title is required"),
  description: z.string(),
  priority: z.enum(["low", "medium", "high"]),
  reportedBy: z.string().min(1, "Required"),
  assignedTo: z.string(),
})
type Values = z.infer<typeof schema>

/**
 * Maintenance request list with status flow. `source` separates facility work orders (properties)
 * from tenant requests (rentals). Pass `unitName`/`tenantId` to scope to one unit or tenant.
 */
export function MaintenanceBoard({
  source, unitName, tenantId, defaultReporter, module,
}: { source: MaintenanceRequest["source"]; unitName?: string; tenantId?: string; defaultReporter?: string; module: "properties" | "rentals" }) {
  const { items, add, update } = useMaintenanceRequests()
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [open, setOpen] = useState(false)
  const [del, setDel] = useState<MaintenanceRequest | null>(null)

  const rows = useMemo(
    () =>
      items
        .filter((r) => r.source === source)
        .filter((r) => (unitName ? r.unitName === unitName : true))
        .filter((r) => (tenantId ? r.tenantId === tenantId : true))
        .filter((r) => (status === "all" ? true : r.status === status))
        .filter((r) => `${r.title} ${r.unitName} ${r.reportedBy}`.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [items, source, unitName, tenantId, status, search],
  )
  const { slice, page, pages, setPage } = usePaged(rows, 6)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { unitName: unitName ?? "", title: "", description: "", priority: "medium", reportedBy: defaultReporter ?? "", assignedTo: "" },
  })

  const save = form.handleSubmit((v) => {
    const unit = units.find((u) => u.name === v.unitName)
    add({
      ...v,
      assignedTo: v.assignedTo || undefined,
      unitId: unit?.id,
      tenantId,
      source,
      status: v.assignedTo ? "assigned" : "open",
      createdAt: todayISO(),
    })
    toast.success("Request logged")
    setOpen(false)
    form.reset()
  })

  const advance = (r: MaintenanceRequest) => {
    const next = FLOW[Math.min(FLOW.indexOf(r.status) + 1, FLOW.length - 1)]
    update(r.id, { status: next })
    toast.success(`Marked ${next}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        search={search}
        onSearch={setSearch}
        placeholder="Search requests"
        actions={
          allow(module, "create") && (
            <Button leadingIcon={RiAddLine} onClick={() => setOpen(true)}>New request</Button>
          )
        }
      >
        <SelectBox
          label="Status"
          value={status}
          onChange={setStatus}
          options={[{ value: "all", label: "All statuses" }, ...FLOW.map((s) => ({ value: s, label: s }))]}
        />
      </Toolbar>

      {rows.length === 0 ? (
        <EmptyBlock icon={RiToolsLine} title="No maintenance requests" description="Logged requests move through open, assigned, in-progress and resolved." />
      ) : (
        <ul className="flex flex-col gap-3">
          {slice.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-body-medium text-text-primary">{r.title}</span>
                  <Tag>{r.status}</Tag>
                  <Tag>{r.priority}</Tag>
                </div>
                <p className="mt-1 text-body-regular text-text-secondary">
                  {r.unitName} · {r.reportedBy} · {fmtDate(r.createdAt)}
                  {r.assignedTo ? ` · ${r.assignedTo}` : ""}
                </p>
                {r.description && <p className="mt-1 text-body-regular text-text-secondary">{r.description}</p>}
              </div>
              {allow(module, "edit") && (
                <div className="flex gap-2">
                  {r.status !== "resolved" && (
                    <Button size="small" variant="secondary" onClick={() => advance(r)}>
                      {r.status === "open" ? "Assign" : r.status === "assigned" ? "Start work" : "Resolve"}
                    </Button>
                  )}
                  {allow(module, "delete") && (
                    <Button size="small" variant="ghost" onClick={() => setDel(r)}>Delete</Button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pages={pages} onChange={setPage} />

      <FormDialog isOpen={open} onOpenChange={setOpen} title="New maintenance request" submitLabel="Log request" onSubmit={save}>
        <FSelect control={form.control} name="unitName" label="Unit" options={units.map((u) => ({ value: u.name, label: u.name }))} />
        <FInput control={form.control} name="title" label="Title" />
        <FTextarea control={form.control} name="description" label="Description" />
        <FSelect control={form.control} name="priority" label="Priority" options={["low", "medium", "high"].map((v) => ({ value: v, label: v }))} />
        <FInput control={form.control} name="reportedBy" label="Reported by" />
        <FInput control={form.control} name="assignedTo" label="Assign to (optional)" />
      </FormDialog>
      <ConfirmDelete
        isOpen={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        subject={`request "${del?.title ?? ""}"`}
        onConfirm={() => del && removeWithUndo(useMaintenanceRequests, del.id, "Request")}
      />
    </div>
  )
}
