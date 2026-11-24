"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiAlertLine, RiDeleteBin6Line, RiEditLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useRisks } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { Card, Empty, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { Risk, RiskStatus } from "@/types/core-ext"

const STATUSES: RiskStatus[] = ["Open", "Mitigating", "Closed"]
const score = (r: Risk) => r.probability * r.impact
const scoreColor = (n: number): ChipColor => (n >= 15 ? "rose" : n >= 8 ? "orange" : n >= 4 ? "yellow" : "lime")
const CELL = ["bg-chart-7/30", "bg-chart-8/30", "bg-chart-8/60", "bg-chart-3/40", "bg-chart-3/70"]
const cellTone = (n: number) => CELL[n >= 15 ? 4 : n >= 10 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0]

const schema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  description: z.string().trim(),
  probability: z.number().min(1).max(5),
  impact: z.number().min(1).max(5),
  owner: z.string().trim().min(2, "Enter an owner"),
  mitigation: z.string().trim(),
  status: z.string().min(1),
})
type Values = z.infer<typeof schema>

function RiskForm({ projectId, risk, close }: { projectId: string; risk?: Risk; close: () => void }) {
  const { add, update } = useRisks()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      title: risk?.title ?? "",
      description: risk?.description ?? "",
      probability: risk?.probability ?? 3,
      impact: risk?.impact ?? 3,
      owner: risk?.owner ?? "",
      mitigation: risk?.mitigation ?? "",
      status: risk?.status ?? "Open",
    },
  })
  const submit = form.handleSubmit((v) => {
    const data = { ...v, status: v.status as RiskStatus }
    if (risk) {
      update(risk.id, data)
      notifySaved("Risk")
    } else {
      add({ ...data, projectId })
      notifyCreated("Risk")
    }
    close()
  })
  return (
    <FormShell title={risk ? "Edit risk" : "New risk"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="title" label="Risk" />
      <AreaF control={form.control} name="description" label="Description" rows={2} />
      <FormGrid>
        <NumF control={form.control} name="probability" label="Probability (1-5)" min={1} max={5} />
        <NumF control={form.control} name="impact" label="Impact (1-5)" min={1} max={5} />
        <TextF control={form.control} name="owner" label="Owner" />
        <SelF control={form.control} name="status" label="Status" options={toOptions(STATUSES)} />
      </FormGrid>
      <AreaF control={form.control} name="mitigation" label="Mitigation plan" rows={2} />
    </FormShell>
  )
}

export function ProjectRisks({ projectId }: { projectId: string }) {
  const allow = useCan()
  const { items } = useRisks()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Risk | undefined>()
  const [deleting, setDeleting] = useState<Risk | null>(null)
  const own = useMemo(() => items.filter((r) => r.projectId === projectId).sort((a, b) => score(b) - score(a)), [items, projectId])
  const live = own.filter((r) => r.status !== "Closed")

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <SectionCard title="Heat map" description="Probability against impact for open risks." className="xl:col-span-1">
        <div className="grid grid-cols-[auto_repeat(5,1fr)] gap-1" role="img" aria-label="Risk heat map">
          {[5, 4, 3, 2, 1].map((p) => (
            <div key={p} className="contents">
              <span className="flex items-center pe-1 text-caption-1-medium text-text-secondary">P{p}</span>
              {[1, 2, 3, 4, 5].map((i) => {
                const n = live.filter((r) => r.probability === p && r.impact === i).length
                return (
                  <span key={i} className={`flex aspect-square items-center justify-center rounded-lg text-body-medium text-text-primary ${cellTone(p * i)}`}>
                    {n || ""}
                  </span>
                )
              })}
            </div>
          ))}
          <span />
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className="text-center text-caption-1-medium text-text-secondary">I{i}</span>
          ))}
        </div>
      </SectionCard>
      <SectionCard
        title="Risk register"
        className="xl:col-span-2"
        action={
          allow("projects", "create") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>New risk</Button>
          ) : null
        }
      >
        {own.length === 0 ? (
          <Empty icon={RiAlertLine} title="No risks logged" description="Record risks with probability, impact and a mitigation." />
        ) : (
          <div className="flex flex-col gap-3">
            {own.map((r) => (
              <Card key={r.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-body-medium text-text-primary">{r.title}</span>
                    <span className="text-caption-1-medium text-text-secondary">Owner {r.owner}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Pill color={scoreColor(score(r))}>Score {score(r)}</Pill>
                    <Pill color={r.status === "Closed" ? "lime" : r.status === "Mitigating" ? "blue" : "yellow"}>{r.status}</Pill>
                    <RowActions
                      label="Risk actions"
                      actions={[
                        { label: "Edit", icon: RiEditLine, hidden: !allow("projects", "edit"), onSelect: () => { setEditing(r); setOpen(true) } },
                        { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("projects", "delete"), onSelect: () => setDeleting(r) },
                      ]}
                    />
                  </div>
                </div>
                {r.description ? <p className="text-body-regular text-text-primary">{r.description}</p> : null}
                <p className="text-caption-1-medium text-text-secondary">P{r.probability} x I{r.impact}. {r.mitigation ? `Mitigation: ${r.mitigation}` : "No mitigation yet."}</p>
              </Card>
            ))}
          </div>
        )}
      </SectionCard>
      <FormDialog isOpen={open} onOpenChange={setOpen} size="lg">
        {(close) => <RiskForm projectId={projectId} risk={editing} close={close} />}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `risk "${deleting.title}"` : "risk"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useRisks, deleting.id, "Risk")
          setDeleting(null)
        }}
      />
    </div>
  )
}
