"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { addMonths, format, getDaysInMonth, parseISO } from "date-fns"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiArrowLeftSLine, RiArrowRightSLine, RiLoginCircleLine, RiLogoutCircleRLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { IconButton } from "@/components/base/buttons/icon-button"
import { toast } from "@/components/base/toast/toast"
import { useWorkers } from "@/lib/store"
import { useAttendance } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { FormGrid, NumF, SelF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { attendanceTotals, monthKey, monthLabel } from "@/features/core-kit/people"
import { Card, Pill, SectionCard } from "@/features/core-kit/ui"
import type { AttendanceRecord, AttendanceStatus } from "@/types/core-ext"
import type { Worker } from "@/types/workers"

const STATUS: Record<AttendanceStatus, { label: string; short: string; tone: string; chip: ChipColor }> = {
  present: { label: "Present", short: "P", tone: "bg-chart-7/40 text-text-primary", chip: "lime" },
  half: { label: "Half day", short: "H", tone: "bg-chart-8/40 text-text-primary", chip: "yellow" },
  absent: { label: "Absent", short: "A", tone: "bg-chart-3/40 text-text-primary", chip: "rose" },
  leave: { label: "On leave", short: "L", tone: "bg-chart-4/40 text-text-primary", chip: "cyan" },
  holiday: { label: "Holiday", short: "O", tone: "bg-background-tertiary-default text-text-secondary", chip: "neutral" },
}
const STATUS_OPTIONS = (Object.keys(STATUS) as AttendanceStatus[]).map((k) => ({ value: k, label: STATUS[k].label }))

const nowHM = () => format(new Date(), "HH:mm")
const hours = (a: string, b: string) => {
  const [ah, am] = a.split(":").map(Number)
  const [bh, bm] = b.split(":").map(Number)
  return (bh * 60 + bm - (ah * 60 + am)) / 60
}

const schema = z.object({
  status: z.string().min(1),
  clockIn: z.string(),
  clockOut: z.string(),
  overtimeHours: z.number().min(0).max(12),
})
type Values = z.infer<typeof schema>

function CellForm({ worker, date, record, close }: { worker: Worker; date: string; record?: AttendanceRecord; close: () => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      status: record?.status ?? "present",
      clockIn: record?.clockIn ?? "",
      clockOut: record?.clockOut ?? "",
      overtimeHours: record?.overtimeHours ?? 0,
    },
  })
  const submit = form.handleSubmit((v) => {
    const data = {
      status: v.status as AttendanceStatus,
      clockIn: v.clockIn || undefined,
      clockOut: v.clockOut || undefined,
      overtimeHours: v.overtimeHours,
    }
    const st = useAttendance.getState()
    if (record) st.update(record.id, data)
    else st.add({ workerId: worker.id, date, ...data })
    toast("Attendance saved", { status: "success" })
    close()
  })
  return (
    <FormShell title="Attendance" description={`${worker.name} - ${fmtDate(date, "EEE, d MMM yyyy")}`} onSubmit={submit} close={close}>
      <SelF control={form.control} name="status" label="Status" options={STATUS_OPTIONS} />
      <FormGrid>
        <TextF control={form.control} name="clockIn" label="Clock in" type="time" />
        <TextF control={form.control} name="clockOut" label="Clock out" type="time" />
        <NumF control={form.control} name="overtimeHours" label="Overtime (hours)" max={12} />
      </FormGrid>
      {record ? (
        <div>
          <Button
            type="button"
            variant="danger"
            size="small"
            onClick={() => {
              useAttendance.getState().remove(record.id)
              toast("Record cleared", { status: "success" })
              close()
            }}
          >
            Clear this day
          </Button>
        </div>
      ) : null}
    </FormShell>
  )
}

export function AttendanceBoard({ workerId }: { workerId?: string }) {
  const allow = useCan()
  const { items: allWorkers } = useWorkers()
  const { items: records } = useAttendance()
  const workers = useMemo(() => allWorkers.filter((w) => (workerId ? w.id === workerId : w.status !== "inactive")), [allWorkers, workerId])

  const [month, setMonth] = useState(() => {
    const latest = useAttendance
      .getState()
      .items.filter((r) => !workerId || r.workerId === workerId)
      .map((r) => r.date.slice(0, 7))
      .sort()
      .pop()
    return latest ?? monthKey(new Date())
  })
  const [cell, setCell] = useState<{ worker: Worker; date: string } | null>(null)

  const byKey = useMemo(() => new Map(records.map((r) => [`${r.workerId}|${r.date}`, r])), [records])
  const first = parseISO(`${month}-01`)
  const days = getDaysInMonth(first)
  const dayList = Array.from({ length: days }, (_, i) => i + 1)
  const dateOf = (d: number) => `${month}-${String(d).padStart(2, "0")}`
  const today = todayISO()
  const canEdit = allow("workers", "edit")

  const clockIn = (w: Worker) => {
    const rec = byKey.get(`${w.id}|${today}`)
    if (rec?.clockIn) return toast(`${w.name} already clocked in`, { status: "information" })
    const st = useAttendance.getState()
    if (rec) st.update(rec.id, { status: "present", clockIn: nowHM() })
    else st.add({ workerId: w.id, date: today, status: "present", clockIn: nowHM(), overtimeHours: 0 })
    toast(`${w.name} clocked in at ${nowHM()}`, { status: "success" })
  }
  const clockOut = (w: Worker) => {
    const rec = byKey.get(`${w.id}|${today}`)
    if (!rec?.clockIn) return toast("Clock in first", { status: "error" })
    const out = nowHM()
    const worked = hours(rec.clockIn, out)
    useAttendance.getState().update(rec.id, { clockOut: out, overtimeHours: Math.max(0, Math.floor(worked - 9)) })
    toast(`${w.name} clocked out at ${out}`, { status: "success" })
  }

  return (
    <div className="flex flex-col gap-4">
      <SectionCard title="Today" description={`${fmtDate(today, "EEEE, d MMMM yyyy")}. Clock workers in and out.`}>
        <ul className="flex flex-col divide-y divide-border-button-default">
          {workers.map((w) => {
            const rec = byKey.get(`${w.id}|${today}`)
            return (
              <li key={w.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
                <span className="min-w-0 flex-1 basis-40 truncate text-body-medium text-text-primary">{w.name}</span>
                <span className="flex items-center gap-2 text-caption-1-medium text-text-secondary tabular-nums">
                  {rec ? <Pill color={STATUS[rec.status].chip}>{STATUS[rec.status].label}</Pill> : <Pill>Not in</Pill>}
                  {rec?.clockIn ? `${rec.clockIn} - ${rec.clockOut ?? "..."}` : ""}
                </span>
                {canEdit ? (
                  <span className="flex gap-2">
                    <Button size="small" variant="secondary" leadingIcon={RiLoginCircleLine} disabled={!!rec?.clockIn} onClick={() => clockIn(w)}>Clock in</Button>
                    <Button size="small" variant="secondary" leadingIcon={RiLogoutCircleRLine} disabled={!rec?.clockIn || !!rec?.clockOut} onClick={() => clockOut(w)}>Clock out</Button>
                  </span>
                ) : null}
              </li>
            )
          })}
        </ul>
      </SectionCard>

      <Card className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 md:p-5">
          <div>
            <h2 className="text-headline-medium text-text-primary">Monthly attendance</h2>
            <p className="text-body-regular text-text-secondary">Tap a day to edit. P present, H half, A absent, L leave, O holiday.</p>
          </div>
          <div className="flex items-center gap-2">
            <IconButton icon={RiArrowLeftSLine} size="small" aria-label="Previous month" onClick={() => setMonth(monthKey(addMonths(first, -1)))} />
            <span className="min-w-24 text-center text-body-medium tabular-nums">{monthLabel(month)}</span>
            <IconButton icon={RiArrowRightSLine} size="small" aria-label="Next month" onClick={() => setMonth(monthKey(addMonths(first, 1)))} />
          </div>
        </div>
        <div className="overflow-x-auto border-t border-border-button-default" role="region" aria-label="Attendance grid" tabIndex={0}>
          <table className="border-separate border-spacing-0 text-center">
            <thead>
              <tr>
                <th className="sticky start-0 z-10 w-32 min-w-32 border-b border-border-button-default bg-background-primary-default px-3 py-2 text-start text-caption-1-medium text-text-secondary md:w-44 md:min-w-44">Worker</th>
                {dayList.map((d) => {
                  const dow = new Date(`${dateOf(d)}T00:00:00`).getDay()
                  return (
                    <th key={d} className={`min-w-8 border-b border-border-button-default px-0.5 py-1 text-caption-1-medium ${dow === 0 ? "text-text-tertiary" : "text-text-secondary"} ${dateOf(d) === today ? "text-accent-600" : ""}`}>
                      <span className="block">{d}</span>
                      <span className="block text-[10px]">{"SMTWTFS"[dow]}</span>
                    </th>
                  )
                })}
                <th className="min-w-14 border-b border-border-button-default px-2 py-2 text-caption-1-medium text-text-secondary">Days</th>
                <th className="min-w-12 border-b border-border-button-default px-2 py-2 text-caption-1-medium text-text-secondary">OT h</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => {
                const monthRecs = dayList.map((d) => byKey.get(`${w.id}|${dateOf(d)}`)).filter((r): r is AttendanceRecord => !!r)
                const t = attendanceTotals(monthRecs)
                return (
                  <tr key={w.id}>
                    <th scope="row" className="sticky start-0 z-10 w-32 min-w-32 truncate border-b border-border-button-default bg-background-primary-default px-3 py-1.5 text-start text-body-medium text-text-primary md:w-44 md:min-w-44">
                      {w.name}
                    </th>
                    {dayList.map((d) => {
                      const date = dateOf(d)
                      const rec = byKey.get(`${w.id}|${date}`)
                      const sunday = new Date(`${date}T00:00:00`).getDay() === 0
                      return (
                        <td key={d} className="border-b border-border-button-default p-0.5">
                          <button
                            type="button"
                            disabled={!canEdit}
                            onClick={() => setCell({ worker: w, date })}
                            aria-label={`${w.name}, ${fmtDate(date)}, ${rec ? STATUS[rec.status].label : "no record"}`}
                            className={`flex size-7 cursor-pointer items-center justify-center rounded-md text-caption-1-semibold outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:cursor-default ${rec ? STATUS[rec.status].tone : sunday ? "bg-background-secondary-default" : "text-text-tertiary hover:bg-background-secondary-hover"}`}
                          >
                            {rec ? STATUS[rec.status].short : sunday ? "" : "-"}
                          </button>
                        </td>
                      )
                    })}
                    <td className="border-b border-border-button-default px-2 text-body-medium tabular-nums">{t.days}</td>
                    <td className="border-b border-border-button-default px-2 text-body-regular tabular-nums">{t.overtime}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <FormDialog isOpen={!!cell} onOpenChange={(o) => !o && setCell(null)}>
        {(close) =>
          cell ? <CellForm worker={cell.worker} date={cell.date} record={byKey.get(`${cell.worker.id}|${cell.date}`)} close={close} /> : <span />
        }
      </FormDialog>
    </div>
  )
}
