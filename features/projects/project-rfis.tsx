"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiChat1Line, RiCheckDoubleLine, RiDeleteBin6Line, RiEditLine, RiQuestionAnswerLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useRfis } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { AreaF, FormGrid, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { Card, Empty, FilterSelect, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { Rfi, RfiStatus } from "@/types/core-ext"

const COLOR: Record<RfiStatus, ChipColor> = { Open: "yellow", Answered: "blue", Closed: "lime" }

const schema = z.object({
  subject: z.string().trim().min(3, "Enter a subject"),
  question: z.string().trim().min(3, "Enter the question"),
  raisedBy: z.string().trim().min(2, "Enter who raised it"),
  assignedTo: z.string().trim().min(2, "Enter an assignee"),
  dueDate: z.string().min(1, "Pick a due date"),
})
type Values = z.infer<typeof schema>

function RfiForm({ projectId, rfi, close }: { projectId: string; rfi?: Rfi; close: () => void }) {
  const { add, update } = useRfis()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      subject: rfi?.subject ?? "",
      question: rfi?.question ?? "",
      raisedBy: rfi?.raisedBy ?? "",
      assignedTo: rfi?.assignedTo ?? "",
      dueDate: rfi?.dueDate ?? "",
    },
  })
  const submit = form.handleSubmit((v) => {
    if (rfi) {
      update(rfi.id, v)
      notifySaved("RFI")
    } else {
      add({ ...v, projectId, date: todayISO(), status: "Open" })
      notifyCreated("RFI")
    }
    close()
  })
  return (
    <FormShell title={rfi ? "Edit RFI" : "New RFI"} onSubmit={submit} close={close}>
      <TextF control={form.control} name="subject" label="Subject" />
      <AreaF control={form.control} name="question" label="Question" />
      <FormGrid>
        <TextF control={form.control} name="raisedBy" label="Raised by" />
        <TextF control={form.control} name="assignedTo" label="Assigned to" />
        <TextF control={form.control} name="dueDate" label="Response due" type="date" />
      </FormGrid>
    </FormShell>
  )
}

const answerSchema = z.object({ answer: z.string().trim().min(2, "Enter an answer") })

function AnswerForm({ rfi, close }: { rfi: Rfi; close: () => void }) {
  const form = useForm<{ answer: string }>({
    resolver: zodResolver(answerSchema) as Resolver<{ answer: string }>,
    defaultValues: { answer: rfi.answer ?? "" },
  })
  const submit = form.handleSubmit((v) => {
    useRfis.getState().update(rfi.id, { answer: v.answer, status: "Answered" })
    notifySaved("Answer")
    close()
  })
  return (
    <FormShell title="Answer RFI" description={rfi.subject} submitLabel="Save answer" onSubmit={submit} close={close}>
      <p className="text-body-regular text-text-secondary">{rfi.question}</p>
      <AreaF control={form.control} name="answer" label="Answer" rows={4} />
    </FormShell>
  )
}

export function ProjectRfis({ projectId }: { projectId: string }) {
  const allow = useCan()
  const { items, update } = useRfis()
  const [status, setStatus] = useState("all")
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Rfi | undefined>()
  const [answering, setAnswering] = useState<Rfi | null>(null)
  const [deleting, setDeleting] = useState<Rfi | null>(null)
  const own = useMemo(
    () => items.filter((r) => r.projectId === projectId && (status === "all" || r.status === status)).sort((a, b) => b.date.localeCompare(a.date)),
    [items, projectId, status],
  )
  const today = todayISO()

  return (
    <SectionCard
      title="Requests for information"
      description="Questions raised on this project and their answers."
      action={
        <div className="flex items-center gap-2">
          <FilterSelect label="Status" value={status} onChange={setStatus} options={(["Open", "Answered", "Closed"] as RfiStatus[]).map((v) => ({ value: v, label: v }))} />
          {allow("projects", "create") ? (
            <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>New RFI</Button>
          ) : null}
        </div>
      }
    >
      {own.length === 0 ? (
        <Empty icon={RiQuestionAnswerLine} title="No RFIs" description="Raise a request for information to get a clarification." />
      ) : (
        <div className="flex flex-col gap-3">
          {own.map((r) => (
            <Card key={r.id} className="flex flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-body-medium text-text-primary">{r.id} - {r.subject}</span>
                  <span className="text-caption-1-medium text-text-secondary">
                    {r.raisedBy} to {r.assignedTo} - due {fmtDate(r.dueDate)}
                    {r.status === "Open" && r.dueDate < today ? " (overdue)" : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Pill color={COLOR[r.status]}>{r.status}</Pill>
                  <RowActions
                    label="RFI actions"
                    actions={[
                      { label: r.answer ? "Edit answer" : "Answer", icon: RiChat1Line, hidden: r.status === "Closed" || !allow("projects", "edit"), onSelect: () => setAnswering(r) },
                      { label: "Close", icon: RiCheckDoubleLine, hidden: r.status === "Closed" || !allow("projects", "edit"), onSelect: () => update(r.id, { status: "Closed" }) },
                      { label: "Edit", icon: RiEditLine, hidden: !allow("projects", "edit"), onSelect: () => { setEditing(r); setOpen(true) } },
                      { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("projects", "delete"), onSelect: () => setDeleting(r) },
                    ]}
                  />
                </div>
              </div>
              <p className="text-body-regular text-text-primary">{r.question}</p>
              {r.answer ? <p className="rounded-2xl bg-background-secondary-default p-3 text-body-regular text-text-primary">Answer: {r.answer}</p> : null}
            </Card>
          ))}
        </div>
      )}
      <FormDialog isOpen={open} onOpenChange={setOpen} size="lg">
        {(close) => <RfiForm projectId={projectId} rfi={editing} close={close} />}
      </FormDialog>
      <FormDialog isOpen={!!answering} onOpenChange={(o) => !o && setAnswering(null)}>
        {(close) => (answering ? <AnswerForm rfi={answering} close={close} /> : <span />)}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `RFI ${deleting.id}` : "RFI"}
        onConfirm={() => {
          if (deleting) removeWithUndo(useRfis, deleting.id, "RFI")
          setDeleting(null)
        }}
      />
    </SectionCard>
  )
}
