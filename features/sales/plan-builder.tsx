"use client"

import { useMemo } from "react"
import { useWatch, type Control, type FieldValues, type Path } from "react-hook-form"
import { z } from "zod"
import { buildSchedule, type InstallmentSpec } from "@/features/commercial/actions"
import { fmtDate, fmtMoney } from "@/features/commercial/lib"
import { FDate, FNumber, FSelect } from "@/features/commercial/ui"

export const planSchema = {
  downPct: z.number().min(5, "Min 5%").max(90, "Max 90%"),
  planType: z.enum(["equal", "milestone"]),
  stageCount: z.number().min(1, "At least 1").max(36, "Max 36"),
  firstDue: z.string().min(1, "Pick the first due date"),
  gapMonths: z.number().min(1).max(12),
}

export interface PlanValues {
  downPct: number
  planType: "equal" | "milestone"
  stageCount: number
  firstDue: string
  gapMonths: number
}

const MILESTONES = ["Foundation complete", "Structure complete", "Roofing complete", "Interior fit-out", "Completion (TOP)"]

export function specFromValues(v: PlanValues): InstallmentSpec {
  const remaining = 100 - v.downPct
  if (v.planType === "milestone") {
    const weights = [10, 20, 15, 15, 20]
    const sum = weights.reduce((a, b) => a + b, 0)
    return {
      downPaymentPct: v.downPct, firstDue: v.firstDue, gapMonths: v.gapMonths,
      stages: MILESTONES.map((label, i) => ({ label, pct: (remaining * weights[i]) / sum })),
    }
  }
  const n = Math.max(1, v.stageCount)
  return {
    downPaymentPct: v.downPct, firstDue: v.firstDue, gapMonths: v.gapMonths,
    stages: Array.from({ length: n }, (_, i) => ({ label: `Instalment ${i + 1}`, pct: remaining / n })),
  }
}

export function planLabel(v: PlanValues) {
  return v.planType === "milestone"
    ? `Construction-linked: ${v.downPct}% down, 5 milestone payments`
    : `${v.stageCount} monthly instalments after ${v.downPct}% down payment`
}

/** Down payment + stage payment inputs with a live schedule preview. */
export function PlanFields<T extends FieldValues>({ control, total }: { control: Control<T>; total: number }) {
  const values = useWatch({ control }) as unknown as PlanValues
  const rows = useMemo(() => {
    if (!values.firstDue || !total) return []
    const spec = specFromValues(values)
    const sched = buildSchedule(total, spec)
    const labels = ["Down payment", ...spec.stages.map((s) => s.label)]
    return sched.map((r, i) => ({ ...r, label: labels[i] }))
  }, [values, total])

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <FNumber control={control} name={"downPct" as Path<T>} label="Down payment (%)" />
        <FSelect
          control={control} name={"planType" as Path<T>} label="Plan type"
          options={[{ value: "equal", label: "Equal instalments" }, { value: "milestone", label: "Construction milestones" }]}
        />
        {values.planType === "equal" && <FNumber control={control} name={"stageCount" as Path<T>} label="Number of instalments" />}
        <FNumber control={control} name={"gapMonths" as Path<T>} label="Months between payments" />
      </div>
      <FDate control={control} name={"firstDue" as Path<T>} label="First payment due" />
      {rows.length > 0 && (
        <div className="rounded-2xl bg-background-secondary-default p-3">
          <p className="mb-2 text-body-medium text-text-primary">Payment schedule preview</p>
          <ul className="max-h-48 divide-y divide-border-button-default overflow-y-auto">
            {rows.map((r, i) => (
              <li key={i} className="flex items-center justify-between gap-2 py-1.5 text-body-regular">
                <span className="text-text-secondary">{r.label} · {fmtDate(r.dueDate)}</span>
                <span className="text-body-medium text-text-primary">{fmtMoney(r.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
