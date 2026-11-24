"use client"

import { useMemo, useState } from "react"
import { format, parseISO } from "date-fns"
import { RiBankCardLine, RiDeleteBin6Line, RiDownload2Line, RiFileList3Line, RiMoneyDollarCircleLine, RiRefreshLine, RiCheckLine } from "@remixicon/react"
import type { ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { usePayroll, useWorkers } from "@/lib/store"
import { useAttendance } from "@/lib/store/core"
import { useCan } from "@/lib/store/session"
import { fmtMoney } from "@/features/core-kit/format"
import { attendanceTotals, labelToKey, monthKey, overtimePay } from "@/features/core-kit/people"
import { useListState } from "@/features/core-kit/use-list"
import { Card, Empty, FilterSelect, Kpi, KpiGrid, Pager, Pill, RowActions, SectionCard, SimpleTable, tdClass, trClass } from "@/features/core-kit/ui"
import { PaymentStatus } from "@/types"
import type { PayrollRecord } from "@/types/workers"

const COLOR: Record<PaymentStatus, ChipColor> = {
  [PaymentStatus.Pending]: "yellow",
  [PaymentStatus.Partial]: "blue",
  [PaymentStatus.Paid]: "lime",
  [PaymentStatus.Overdue]: "rose",
  [PaymentStatus.Cancelled]: "neutral",
}
const CONTRIBUTION_RATE = 0.05

function Payslip({ record, onClose }: { record: PayrollRecord | null; onClose: () => void }) {
  const { items: workers } = useWorkers()
  const { items: att } = useAttendance()
  const worker = workers.find((w) => w.id === record?.workerId)
  const lines = useMemo(() => {
    if (!record) return null
    const key = labelToKey(record.month)
    const recs = att.filter((r) => r.workerId === record.workerId && r.date.startsWith(key))
    const t = attendanceTotals(recs)
    const basic = record.workDays * record.dailyWage
    const extras = Math.max(0, record.totalPay - basic)
    const contribution = Math.round(record.totalPay * CONTRIBUTION_RATE)
    return { t, basic, extras, contribution, net: record.totalPay - contribution }
  }, [record, att])

  return (
    <Modal isOpen={!!record} onOpenChange={(o) => !o && onClose()} size="md">
      {record && lines ? (
        <>
          <ModalHeader title={`Payslip - ${record.month}`} description={`${record.workerName}${worker ? ` (${worker.role})` : ""}`} />
          <ModalBody>
            <dl className="flex flex-col gap-2 text-body-regular">
              <Row label={`Basic pay (${record.workDays} days x ${fmtMoney(record.dailyWage)})`} value={fmtMoney(lines.basic)} />
              <Row label={`Overtime and adjustments (${lines.t.overtime} OT hours logged)`} value={fmtMoney(lines.extras)} />
              <Row label="Gross pay" value={fmtMoney(record.totalPay)} strong />
              <Row label={`Estimated contribution (${CONTRIBUTION_RATE * 100}%)`} value={`- ${fmtMoney(lines.contribution)}`} />
              <Row label="Net pay" value={fmtMoney(lines.net)} strong />
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-caption-1-medium text-text-secondary">
              <Pill color={COLOR[record.status]}>{record.status}</Pill>
              <span>Absent {lines.t.absent} - Leave {lines.t.leave}</span>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Button leadingIcon={RiDownload2Line} onClick={() => window.print()}>Print</Button>
          </ModalFooter>
        </>
      ) : (
        <span />
      )}
    </Modal>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 ${strong ? "border-t border-border-button-default pt-2 text-body-medium text-text-primary" : "text-text-secondary"}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums text-text-primary">{value}</dd>
    </div>
  )
}

export function PayrollBoard({ workerId }: { workerId?: string }) {
  const allow = useCan()
  const { items: all } = usePayroll()
  const { items: workers } = useWorkers()
  const { items: att } = useAttendance()
  const [month, setMonth] = useState("all")
  const [status, setStatus] = useState("all")
  const [slip, setSlip] = useState<PayrollRecord | null>(null)
  const [deleting, setDeleting] = useState<PayrollRecord | null>(null)

  const scoped = useMemo(() => all.filter((p) => !workerId || p.workerId === workerId), [all, workerId])
  const months = useMemo(() => [...new Set(scoped.map((p) => p.month))], [scoped])
  const rows = useMemo(
    () => scoped.filter((p) => (month === "all" || p.month === month) && (status === "all" || p.status === status)),
    [scoped, month, status],
  )
  const list = useListState(rows, {
    searchText: (p) => `${p.workerName} ${p.month}`,
    defaultSort: "worker",
    pageSize: 10,
    sorters: { worker: (a, b) => a.workerName.localeCompare(b.workerName), pay: (a, b) => b.totalPay - a.totalPay },
  })

  const total = rows.reduce((s, p) => s + p.totalPay, 0)
  const paid = rows.filter((p) => p.status === PaymentStatus.Paid).reduce((s, p) => s + p.totalPay, 0)

  /** Computes pay from attendance and rate for a month; pending records are refreshed, paid ones left alone. */
  const generate = () => {
    const key = month === "all" ? (att.map((a) => a.date.slice(0, 7)).sort().pop() ?? monthKey(new Date())) : labelToKey(month)
    const label = format(parseISO(`${key}-01`), "MMM yyyy")
    let created = 0
    let refreshed = 0
    let skipped = 0
    const st = usePayroll.getState()
    workers
      .filter((w) => (!workerId || w.id === workerId) && w.status !== "inactive")
      .forEach((w) => {
        const recs = att.filter((a) => a.workerId === w.id && a.date.startsWith(key))
        if (recs.length === 0) return
        const t = attendanceTotals(recs)
        const totalPay = Math.round(t.days * w.dailyWage + overtimePay(w.dailyWage, t.overtime))
        const existing = st.items.find((p) => p.workerId === w.id && p.month === label)
        if (!existing) {
          st.add({ workerId: w.id, workerName: w.name, month: label, workDays: t.days, dailyWage: w.dailyWage, totalPay, status: PaymentStatus.Pending })
          created++
        } else if (existing.status === PaymentStatus.Pending) {
          st.update(existing.id, { workDays: t.days, dailyWage: w.dailyWage, totalPay })
          refreshed++
        } else skipped++
      })
    toast(`${label}: ${created} created, ${refreshed} refreshed${skipped ? `, ${skipped} already paid` : ""}`, { status: created + refreshed ? "success" : "information" })
  }

  const exportCsv = () => {
    const header = "Worker,Month,Work days,Daily wage,Total pay,Status"
    const body = rows.map((p) => [p.workerName, p.month, p.workDays, p.dailyWage, p.totalPay, p.status].join(","))
    const url = URL.createObjectURL(new Blob([[header, ...body].join("\n")], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = "payroll.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const setStatusOf = (p: PayrollRecord, s: PaymentStatus) => {
    usePayroll.getState().update(p.id, { status: s })
    toast(`${p.workerName}: ${s}`, { status: "success" })
  }

  return (
    <div className="flex flex-col gap-4">
      <KpiGrid>
        <Kpi label="Total payroll" value={fmtMoney(total)} icon={RiMoneyDollarCircleLine} />
        <Kpi label="Paid" value={fmtMoney(paid)} icon={RiCheckLine} />
        <Kpi label="Outstanding" value={fmtMoney(total - paid)} icon={RiBankCardLine} />
        <Kpi label="Payslips" value={rows.length} icon={RiFileList3Line} />
      </KpiGrid>
      <SectionCard
        title="Payroll"
        description="Pay is computed from attendance and each worker's daily rate. Overtime pays 1.5x."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect label="Period" value={month} onChange={setMonth} options={months.map((m) => ({ value: m, label: m }))} />
            <FilterSelect label="Status" value={status} onChange={setStatus} options={Object.values(PaymentStatus).map((s) => ({ value: s, label: s }))} />
            <Button size="small" variant="secondary" leadingIcon={RiDownload2Line} onClick={exportCsv} disabled={rows.length === 0}>Export CSV</Button>
            {allow("workers", "create") ? <Button size="small" leadingIcon={RiRefreshLine} onClick={generate}>Calculate from attendance</Button> : null}
          </div>
        }
        bodyClassName="p-3 md:p-4"
      >
        {list.pageItems.length === 0 ? (
          <Empty icon={RiBankCardLine} title="No payroll records" description="Calculate payroll from attendance to create payslips." />
        ) : (
          <>
            <div className="hidden md:block">
              <SimpleTable head={[{ label: "Worker" }, { label: "Period" }, { label: "Days" }, { label: "Rate" }, { label: "Total" }, { label: "Status" }, { label: "", className: "w-12" }]}>
                {list.pageItems.map((p) => (
                  <tr key={p.id} className={trClass}>
                    <td className={tdClass}>{p.workerName}</td>
                    <td className={tdClass}>{p.month}</td>
                    <td className={`${tdClass} tabular-nums`}>{p.workDays}</td>
                    <td className={`${tdClass} tabular-nums`}>{fmtMoney(p.dailyWage)}</td>
                    <td className={`${tdClass} tabular-nums`}>{fmtMoney(p.totalPay)}</td>
                    <td className={tdClass}><Pill color={COLOR[p.status]}>{p.status}</Pill></td>
                    <td className={tdClass}>
                      <RowActions label={`Actions for ${p.workerName}`} actions={[
                        { label: "View payslip", icon: RiFileList3Line, onSelect: () => setSlip(p) },
                        { label: "Mark paid", icon: RiCheckLine, hidden: p.status === PaymentStatus.Paid || !allow("workers", "edit"), onSelect: () => setStatusOf(p, PaymentStatus.Paid) },
                        { label: "Mark partial", hidden: p.status === PaymentStatus.Partial || !allow("workers", "edit"), onSelect: () => setStatusOf(p, PaymentStatus.Partial) },
                        { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("workers", "delete"), onSelect: () => setDeleting(p) },
                      ]} />
                    </td>
                  </tr>
                ))}
              </SimpleTable>
            </div>
            <div className="flex flex-col gap-3 md:hidden">
              {list.pageItems.map((p) => (
                <Card key={p.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col"><span className="text-body-medium text-text-primary">{p.workerName}</span><span className="text-caption-1-medium text-text-secondary">{p.month} - {p.workDays} days</span></div>
                    <RowActions label={`Actions for ${p.workerName}`} actions={[
                      { label: "View payslip", icon: RiFileList3Line, onSelect: () => setSlip(p) },
                      { label: "Mark paid", icon: RiCheckLine, hidden: p.status === PaymentStatus.Paid || !allow("workers", "edit"), onSelect: () => setStatusOf(p, PaymentStatus.Paid) },
                      { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("workers", "delete"), onSelect: () => setDeleting(p) },
                    ]} />
                  </div>
                  <div className="flex items-center justify-between"><Pill color={COLOR[p.status]}>{p.status}</Pill><span className="text-body-medium tabular-nums">{fmtMoney(p.totalPay)}</span></div>
                </Card>
              ))}
            </div>
            <div className="mt-3"><Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} /></div>
          </>
        )}
      </SectionCard>
      <Payslip record={slip} onClose={() => setSlip(null)} />
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={deleting ? `payslip for ${deleting.workerName} (${deleting.month})` : "payslip"}
        onConfirm={() => {
          if (deleting) removeWithUndo(usePayroll, deleting.id, "Payslip")
          setDeleting(null)
        }}
      />
    </div>
  )
}
