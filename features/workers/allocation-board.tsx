"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiEditLine, RiPieChartLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { useProjects, useWorkers } from "@/lib/store"
import { useAllocations } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { totalAllocation, workerAllocations } from "@/features/core-kit/allocation"
import { NumF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { Card, Empty, FilterSelect, Kpi, KpiGrid, Pill, ProgressLine, SectionCard } from "@/features/core-kit/ui"
import type { Worker } from "@/types/workers"

function EditForm({ worker, close }: { worker: Worker; close: () => void }) {
  const { items: projects } = useProjects()
  const { items: allocations } = useAllocations()
  const rows = workerAllocations(worker.id, projects, allocations)
  const form = useForm<Record<string, number>>({
    resolver: zodResolver(z.record(z.string(), z.number().min(0).max(100))) as Resolver<Record<string, number>>,
    defaultValues: Object.fromEntries(rows.map((r) => [r.projectId, r.percent])),
  })
  const submit = form.handleSubmit((v) => {
    const st = useAllocations.getState()
    Object.entries(v).forEach(([projectId, percent]) => {
      const ex = st.items.find((a) => a.workerId === worker.id && a.projectId === projectId)
      if (ex) st.update(ex.id, { percent })
      else st.add({ workerId: worker.id, projectId, percent })
    })
    toast("Allocation saved", { status: "success" })
    close()
  })
  const watched = useWatch({ control: form.control })
  const total = (Object.values(watched ?? {}) as number[]).reduce<number>((s, n) => s + (Number.isFinite(n) ? n : 0), 0)
  return (
    <FormShell title="Edit allocation" description={worker.name} onSubmit={submit} close={close}>
      {rows.map((r) => (
        <NumF key={r.projectId} control={form.control} name={r.projectId} label={r.projectName} max={100} hint="% of working time" />
      ))}
      <p className={`text-body-medium ${total > 100 ? "text-notification-error-foreground" : "text-text-primary"}`}>Total {total}%{total > 100 ? " (over-allocated)" : ""}</p>
    </FormShell>
  )
}

export function AllocationBoard() {
  const allow = useCan()
  const { items: workers } = useWorkers()
  const { items: projects } = useProjects()
  const { items: allocations } = useAllocations()
  const [filter, setFilter] = useState("all")
  const [editing, setEditing] = useState<Worker | null>(null)

  const data = useMemo(
    () =>
      workers
        .filter((w) => w.status !== "inactive")
        .map((w) => {
          const rows = workerAllocations(w.id, projects, allocations)
          return { w, rows, total: totalAllocation(rows) }
        }),
    [workers, projects, allocations],
  )
  const state = (t: number) => (t > 100 ? "over" : t < 60 ? "under" : "ok")
  const shown = data.filter((d) => filter === "all" || state(d.total) === filter)

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Workers" value={data.length} icon={RiPieChartLine} />
        <Kpi label="Over-allocated" value={data.filter((d) => state(d.total) === "over").length} />
        <Kpi label="Under-allocated" value={data.filter((d) => state(d.total) === "under").length} hint="Below 60%" />
        <Kpi label="Fully utilised" value={data.filter((d) => state(d.total) === "ok").length} />
      </KpiGrid>
      <SectionCard
        title="Resource allocation"
        description="Share of each worker's time across active projects. Unset shares are split evenly."
        action={<FilterSelect label="Load" value={filter} onChange={setFilter} options={[{ value: "over", label: "Over-allocated" }, { value: "under", label: "Under-allocated" }, { value: "ok", label: "Fully utilised" }]} />}
      >
        {shown.length === 0 ? (
          <Empty icon={RiPieChartLine} title="No workers match" />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shown.map(({ w, rows, total }) => (
              <Card key={w.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col"><span className="text-body-medium text-text-primary">{w.name}</span><span className="text-caption-1-medium text-text-secondary">{w.role}</span></div>
                  <div className="flex items-center gap-1">
                    <Pill color={state(total) === "over" ? "rose" : state(total) === "under" ? "yellow" : "lime"}>{total}%</Pill>
                    {allow("workers", "edit") && rows.length > 0 ? <Button size="xs" variant="secondary" leadingIcon={RiEditLine} onClick={() => setEditing(w)}>Edit</Button> : null}
                  </div>
                </div>
                {rows.length === 0 ? (
                  <p className="text-caption-1-medium text-text-secondary">Not on any active project.</p>
                ) : (
                  rows.map((r) => (
                    <div key={r.projectId} className="flex flex-col gap-1">
                      <div className="flex justify-between text-caption-1-medium text-text-secondary"><span className="truncate">{r.projectName}</span><span className="tabular-nums">{r.percent}%</span></div>
                      <ProgressLine value={r.percent} />
                    </div>
                  ))
                )}
              </Card>
            ))}
          </div>
        )}
      </SectionCard>
      <FormDialog isOpen={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {(close) => (editing ? <EditForm worker={editing} close={close} /> : <span />)}
      </FormDialog>
    </div>
  )
}
