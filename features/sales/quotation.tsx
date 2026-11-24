"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/base/buttons/button"
import { Input } from "@/components/base/input/input"
import { NumberField } from "@/components/base/number-field/number-field"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import type { PropertyUnit } from "@/types/properties"
import { buildSchedule } from "@/features/commercial/actions"
import { addMonthsISO, esc, fmtDate, fmtMoney, printHtml, todayISO } from "@/features/commercial/lib"
import { KeyValue } from "@/features/commercial/ui"

/** Quotation / offer preview with a print-friendly output. */
export function QuotationDialog({
  unit, isOpen, onOpenChange, buyerName: initialBuyer = "",
}: { unit: PropertyUnit | null; isOpen: boolean; onOpenChange: (o: boolean) => void; buyerName?: string }) {
  const [buyer, setBuyer] = useState(initialBuyer)
  const [discount, setDiscount] = useState(0)
  const [downPct, setDownPct] = useState(20)

  const data = useMemo(() => {
    if (!unit) return null
    const net = Math.max(0, unit.price - discount)
    const spec = {
      downPaymentPct: downPct, firstDue: addMonthsISO(todayISO(), 1), gapMonths: 1,
      stages: Array.from({ length: 12 }, (_, i) => ({ label: `Instalment ${i + 1}`, pct: (100 - downPct) / 12 })),
    }
    const schedule = buildSchedule(net, spec).map((r, i) => ({ ...r, label: i === 0 ? "Down payment" : `Instalment ${i}` }))
    return { net, schedule, valid: addMonthsISO(todayISO(), 0) }
  }, [unit, discount, downPct])

  if (!unit || !data) return null

  const print = () => {
    const rows = data.schedule.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(fmtDate(r.dueDate))}</td><td class="r">${esc(fmtMoney(r.amount))}</td></tr>`).join("")
    const ok = printHtml(
      `Quotation ${unit.name}`,
      `<h1>Sales quotation</h1><p class="muted">Issued ${esc(fmtDate(todayISO()))} · valid 14 days</p>
       <h2>Prepared for</h2><p>${esc(buyer || "Valued customer")}</p>
       <h2>Unit</h2><p>${esc(unit.name)}<br><span class="muted">${esc(unit.siteName)} · ${unit.bedrooms} bed · ${unit.bathrooms} bath · ${unit.size} sqft</span></p>
       <h2>Pricing</h2><table><tr><td>List price</td><td class="r">${esc(fmtMoney(unit.price))}</td></tr>
       <tr><td>Discount</td><td class="r">- ${esc(fmtMoney(discount))}</td></tr>
       <tr class="total"><td>Net price</td><td class="r">${esc(fmtMoney(data.net))}</td></tr></table>
       <h2>Indicative payment schedule</h2><table><tr><th>Payment</th><th>Due</th><th class="r">Amount</th></tr>${rows}</table>
       <p class="muted">This quotation is indicative and subject to contract.</p>`,
    )
    if (!ok) toast.error("Allow pop-ups to print the quotation")
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {({ close }) => (
        <>
          <ModalHeader title="Quotation" description={unit.name} />
          <ModalBody>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input label="Prepared for" value={buyer} onChange={setBuyer} placeholder="Buyer name" />
                <NumberField label="Discount (SGD)" value={discount} minValue={0} step={1000} onChange={(v) => setDiscount(Number.isNaN(v) ? 0 : v)} />
                <NumberField label="Down payment (%)" value={downPct} minValue={5} maxValue={90} onChange={(v) => setDownPct(Number.isNaN(v) ? 20 : v)} />
              </div>
              <div className="rounded-2xl border border-border-button-default p-4">
                <p className="text-title-3-semibold text-text-primary">Offer preview</p>
                <p className="text-body-regular text-text-secondary">{unit.siteName} · {unit.bedrooms} bed · {unit.size} sqft</p>
                <div className="mt-2 divide-y divide-border-button-default">
                  <KeyValue label="List price">{fmtMoney(unit.price)}</KeyValue>
                  <KeyValue label="Discount">- {fmtMoney(discount)}</KeyValue>
                  <KeyValue label="Net price">{fmtMoney(data.net)}</KeyValue>
                  <KeyValue label="Down payment">{fmtMoney(data.schedule[0].amount)}</KeyValue>
                  <KeyValue label="Then">12 x {fmtMoney(data.schedule[1]?.amount ?? 0)}</KeyValue>
                </div>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>Close</Button>
            <Button onClick={print}>Print / save PDF</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
