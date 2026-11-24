"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiAwardLine, RiDeleteBin6Line, RiRefreshLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { notifyCreated } from "@/lib/crud"
import { useWorkers } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { FormGrid, SelF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { certColor, certLabel, certState, renewedExpiry } from "@/features/core-kit/people"
import { useListState } from "@/features/core-kit/use-list"
import { Card, Empty, FilterSelect, Kpi, KpiGrid, Pager, Pill, RowActions, SectionCard } from "@/features/core-kit/ui"
import type { Certification } from "@/types/workers"

const schema = z
  .object({
    workerId: z.string().min(1, "Select a worker"),
    name: z.string().trim().min(2, "Enter the certification"),
    issuer: z.string().trim().min(2, "Enter the issuer"),
    issueDate: z.string().min(1, "Pick the issue date"),
    expiryDate: z.string().min(1, "Pick the expiry date"),
  })
  .refine((v) => v.expiryDate > v.issueDate, { path: ["expiryDate"], message: "Expiry must be after issue" })
type Values = z.infer<typeof schema>

function CertForm({ workerId, close }: { workerId?: string; close: () => void }) {
  const { items: workers } = useWorkers()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { workerId: workerId ?? "", name: "", issuer: "", issueDate: todayISO(), expiryDate: "" },
  })
  const submit = form.handleSubmit((v) => {
    const w = workers.find((x) => x.id === v.workerId)
    if (!w) return
    const cert: Certification = { name: v.name, issuer: v.issuer, issueDate: v.issueDate, expiryDate: v.expiryDate, status: certState(v.expiryDate).state === "expired" ? "expired" : "active" }
    useWorkers.getState().update(w.id, { certifications: [...w.certifications, cert] })
    notifyCreated("Certification")
    close()
  })
  return (
    <FormShell title="Add certification" onSubmit={submit} close={close} submitLabel="Add">
      {workerId ? null : <SelF control={form.control} name="workerId" label="Worker" options={workers.map((w) => ({ value: w.id, label: w.name }))} />}
      <TextF control={form.control} name="name" label="Certification or licence" />
      <TextF control={form.control} name="issuer" label="Issuer" />
      <FormGrid>
        <TextF control={form.control} name="issueDate" label="Issued" type="date" />
        <TextF control={form.control} name="expiryDate" label="Expires" type="date" />
      </FormGrid>
    </FormShell>
  )
}

interface Row {
  key: string
  workerId: string
  workerName: string
  index: number
  cert: Certification
}

export function CertificationBoard({ workerId }: { workerId?: string }) {
  const allow = useCan()
  const { items: workers } = useWorkers()
  const [state, setState] = useState("all")
  const [open, setOpen] = useState(false)

  const rows: Row[] = useMemo(
    () =>
      workers
        .filter((w) => !workerId || w.id === workerId)
        .flatMap((w) => w.certifications.map((cert, index) => ({ key: `${w.id}-${index}`, workerId: w.id, workerName: w.name, index, cert }))),
    [workers, workerId],
  )
  const filtered = rows.filter((r) => state === "all" || certState(r.cert.expiryDate).state === state)
  const list = useListState(filtered, {
    searchText: (r) => `${r.workerName} ${r.cert.name} ${r.cert.issuer}`,
    defaultSort: "expiry",
    pageSize: 8,
    sorters: { expiry: (a, b) => a.cert.expiryDate.localeCompare(b.cert.expiryDate) },
  })
  const count = (s: string) => rows.filter((r) => certState(r.cert.expiryDate).state === s).length

  const patchCerts = (wid: string, fn: (c: Certification[]) => Certification[]) => {
    const w = useWorkers.getState().items.find((x) => x.id === wid)
    if (w) useWorkers.getState().update(wid, { certifications: fn(w.certifications) })
  }

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Certifications" value={rows.length} icon={RiAwardLine} />
        <Kpi label="Valid" value={count("valid")} />
        <Kpi label="Expiring in 90 days" value={count("expiring")} />
        <Kpi label="Expired" value={count("expired")} />
      </KpiGrid>
      <SectionCard
        title="Certifications and licences"
        action={
          <div className="flex items-center gap-2">
            <FilterSelect label="State" value={state} onChange={setState} options={[{ value: "valid", label: "Valid" }, { value: "expiring", label: "Expiring" }, { value: "expired", label: "Expired" }]} />
            {allow("workers", "create") ? <Button size="small" leadingIcon={RiAddLine} onClick={() => setOpen(true)}>Add</Button> : null}
          </div>
        }
      >
        {list.pageItems.length === 0 ? (
          <Empty icon={RiAwardLine} title="No certifications" description="Add safety cards, licences and training records." />
        ) : (
          <div className="flex flex-col gap-3">
            {list.pageItems.map((r) => (
              <Card key={r.key} className="flex flex-col gap-1.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-body-medium text-text-primary">{r.cert.name}</span>
                    <span className="text-caption-1-medium text-text-secondary">{workerId ? r.cert.issuer : `${r.workerName} - ${r.cert.issuer}`}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Pill color={certColor[certState(r.cert.expiryDate).state]}>{certLabel(r.cert.expiryDate)}</Pill>
                    <RowActions
                      label="Certification actions"
                      actions={[
                        {
                          label: "Renew for 1 year",
                          icon: RiRefreshLine,
                          hidden: !allow("workers", "edit"),
                          onSelect: () => {
                            patchCerts(r.workerId, (c) => c.map((x, i) => (i === r.index ? { ...x, issueDate: todayISO(), expiryDate: renewedExpiry(x), status: "active" } : x)))
                            toast("Certification renewed", { status: "success" })
                          },
                        },
                        {
                          label: "Delete",
                          icon: RiDeleteBin6Line,
                          danger: true,
                          hidden: !allow("workers", "delete"),
                          onSelect: () => {
                            const prev = useWorkers.getState().items.find((x) => x.id === r.workerId)?.certifications ?? []
                            patchCerts(r.workerId, (c) => c.filter((_, i) => i !== r.index))
                            toast("Certification deleted", { status: "success", actions: [{ label: "Undo", onClick: () => patchCerts(r.workerId, () => prev) }] })
                          },
                        },
                      ]}
                    />
                  </div>
                </div>
                <span className="text-caption-1-medium text-text-secondary">Issued {fmtDate(r.cert.issueDate)} - expires {fmtDate(r.cert.expiryDate)}</span>
              </Card>
            ))}
            <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
          </div>
        )}
      </SectionCard>
      <FormDialog isOpen={open} onOpenChange={setOpen}>
        {(close) => <CertForm workerId={workerId} close={close} />}
      </FormDialog>
    </div>
  )
}
