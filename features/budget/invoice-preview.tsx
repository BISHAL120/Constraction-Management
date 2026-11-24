"use client"

import { useRef } from "react"
import { RiPrinterLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import type { BillingX, InvoicePayment } from "@/types/ops-ext"
import { fmtDate, fmtMoneyExact } from "@/features/ops-kit/format"
import { netPayable, paidOn, retentionOf } from "./derive"

const PRINT_CSS = `
  body{font-family:Inter,system-ui,sans-serif;color:#111;margin:32px}
  h1{font-size:22px;margin:0} h2{font-size:14px;margin:0 0 4px;color:#555;text-transform:uppercase;letter-spacing:.04em}
  table{width:100%;border-collapse:collapse;margin-top:16px} th,td{padding:8px 6px;text-align:left;border-bottom:1px solid #ddd;font-size:13px}
  td.n,th.n{text-align:right} .tot td{font-weight:600;border-bottom:none}
  .row{display:flex;justify-content:space-between;gap:24px;margin-top:20px} .muted{color:#666;font-size:12px}
`

export function InvoiceDocument({ b, payments }: { b: BillingX; payments: InvoicePayment[] }) {
  const paid = paidOn(payments, b.id)
  const ret = retentionOf(b)
  const net = netPayable(b)
  const claim = b.kind === "progress-claim"
  return (
    <div className="flex flex-col gap-5 text-text-primary">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-title-2-medium">{claim ? `Progress claim no. ${b.claimNo ?? 1}` : "Tax invoice"}</h1>
          <p className="text-body-regular text-text-secondary">{b.id}</p>
        </div>
        <div className="text-end text-body-regular text-text-secondary">
          <div>Issued {fmtDate(b.issuedDate)}</div>
          <div>Due {fmtDate(b.dueDate)}</div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><h2 className="text-caption-1-semibold text-text-tertiary uppercase">Bill to</h2><p className="text-body-medium">{b.clientName}</p><p className="text-body-regular text-text-secondary">{b.siteName}</p></div>
        <div><h2 className="text-caption-1-semibold text-text-tertiary uppercase">From</h2><p className="text-body-medium">BuildCore Construction Pte Ltd</p><p className="text-body-regular text-text-secondary">UEN 201912345K</p></div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-body-regular">
          <thead><tr className="border-b border-separator-border text-start text-text-tertiary"><th className="py-2 text-start">Description</th><th className="py-2 text-end">Amount</th></tr></thead>
          <tbody>
            {claim ? (
              <>
                <tr className="border-b border-separator-border"><td className="py-2">Contract value</td><td className="py-2 text-end">{fmtMoneyExact(b.contractValue ?? 0)}</td></tr>
                <tr className="border-b border-separator-border"><td className="py-2">Work done to date ({b.workDonePct ?? 0}%)</td><td className="py-2 text-end">{fmtMoneyExact(((b.contractValue ?? 0) * (b.workDonePct ?? 0)) / 100)}</td></tr>
                <tr className="border-b border-separator-border"><td className="py-2">Less previously certified</td><td className="py-2 text-end">({fmtMoneyExact(b.previouslyCertified ?? 0)})</td></tr>
              </>
            ) : null}
            <tr className="border-b border-separator-border"><td className="py-2">{b.description}</td><td className="py-2 text-end">{fmtMoneyExact(b.amount)}</td></tr>
            {ret > 0 ? <tr className="border-b border-separator-border"><td className="py-2">Less retention ({b.retentionPct}%)</td><td className="py-2 text-end">({fmtMoneyExact(ret)})</td></tr> : null}
            <tr className="border-b border-separator-border"><td className="py-2 text-body-medium">Net amount due</td><td className="py-2 text-end text-body-medium">{fmtMoneyExact(net)}</td></tr>
            {paid > 0 ? <tr className="border-b border-separator-border"><td className="py-2">Payments received</td><td className="py-2 text-end">({fmtMoneyExact(paid)})</td></tr> : null}
            <tr><td className="py-2 text-body-medium">Balance</td><td className="py-2 text-end text-headline-medium">{fmtMoneyExact(Math.max(0, net - paid))}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="text-caption-1-medium text-text-tertiary">Payment by bank transfer to the account on file. Retention is released at the end of the defects liability period.</p>
    </div>
  )
}

/** Modal with the invoice and a Print button (opens a clean print window). */
export function InvoicePreviewModal({ b, payments, onClose }: { b: BillingX | null; payments: InvoicePayment[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  function print() {
    const w = window.open("", "_blank", "width=800,height=900")
    if (!w || !ref.current) return
    w.document.write(`<html><head><title>${b?.id ?? "Invoice"}</title><style>${PRINT_CSS}</style></head><body>${ref.current.innerHTML}</body></html>`)
    w.document.close()
    w.focus()
    w.print()
  }
  return (
    <Modal isOpen={!!b} onOpenChange={(o) => !o && onClose()} size="lg">
      {({ close }) => (
        <>
          <ModalHeader title="Invoice preview" description={b?.id} />
          <ModalBody>
            <div ref={ref}>{b ? <InvoiceDocument b={b} payments={payments} /> : null}</div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>Close</Button>
            <Button leadingIcon={RiPrinterLine} onClick={print}>Print / save PDF</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
