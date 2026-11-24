"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiArrowLeftLine, RiBuilding2Line, RiImageLine, RiLinksLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useBookings, useProperties, useTenants } from "@/lib/store"
import { useBookingExt, usePriceHistory, useUnitExt } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { UnitExt } from "@/types/commercial-ext"
import { PageHeader } from "@/features/shared/page-header"
import { setUnitStatus } from "@/features/commercial/actions"
import { SimpleLine } from "@/features/commercial/chart"
import { MaintenanceBoard } from "@/features/commercial/maintenance"
import { UNIT_STATUSES, fmtDate, fmtMoney, fmtMoneyCompact, unitColor, unitLabel } from "@/features/commercial/lib"
import {
  Card, EmptyBlock, FInput, FTextarea, FormDialog, KeyValue, LinkButton, PageShell, SectionTitle, SelectBox, Tag,
} from "@/features/commercial/ui"
import { QuotationDialog } from "@/features/sales/quotation"
import { UnitFormDialog } from "./unit-form"

const specSchema = z.object({
  building: z.string(),
  finishes: z.string(),
  tenure: z.string(),
  completionYear: z.string(),
  amenities: z.string(),
  photos: z.string(),
  tourUrl: z.string(),
})
type SpecValues = z.infer<typeof specSchema>

const DEFAULT_EXT = (id: string): UnitExt => ({
  id, building: "", finishes: "", tenure: "99-year leasehold", completionYear: 2027, amenities: [], photos: [], tourUrl: "",
})

export function PropertyDetail({ unitId }: { unitId: string }) {
  const router = useRouter()
  const allow = useCan()
  const unit = useProperties((s) => s.items.find((u) => u.id === unitId))
  const exts = useUnitExt()
  const history = usePriceHistory((s) => s.items)
  const bookingExt = useBookingExt((s) => s.items)
  const bookings = useBookings((s) => s.items)
  const tenants = useTenants((s) => s.items)
  const [editOpen, setEditOpen] = useState(false)
  const [specOpen, setSpecOpen] = useState(false)
  const [delOpen, setDelOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)

  const ext = exts.items.find((e) => e.id === unitId) ?? DEFAULT_EXT(unitId)
  const form = useForm<SpecValues>({ resolver: zodResolver(specSchema) })
  useEffect(() => {
    if (specOpen)
      form.reset({
        building: ext.building, finishes: ext.finishes, tenure: ext.tenure, completionYear: String(ext.completionYear),
        amenities: ext.amenities.join(", "), photos: ext.photos.join(", "), tourUrl: ext.tourUrl,
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specOpen])

  const unitHistory = useMemo(
    () => history.filter((h) => h.unitId === unitId).sort((a, b) => a.date.localeCompare(b.date)),
    [history, unitId],
  )
  const unitBookings = useMemo(() => {
    const ids = bookingExt.filter((b) => b.unitId === unitId).map((b) => b.id)
    return bookings.filter((b) => ids.includes(b.id) || (unit && b.unitName === unit.name))
  }, [bookings, bookingExt, unitId, unit])
  const tenant = unit ? tenants.find((t) => t.name === unit.tenantName) : undefined

  if (!unit) {
    return (
      <PageShell>
        <PageHeader title="Unit not found" description="The requested unit does not exist or was deleted." />
        <EmptyBlock icon={RiBuilding2Line} title="Unit not found" action={<LinkButton href="/properties">Back to properties</LinkButton>} />
      </PageShell>
    )
  }

  const saveSpecs = form.handleSubmit((v) => {
    const next: UnitExt = {
      id: unitId, building: v.building, finishes: v.finishes, tenure: v.tenure,
      completionYear: Number(v.completionYear) || ext.completionYear,
      amenities: v.amenities.split(",").map((s) => s.trim()).filter(Boolean),
      photos: v.photos.split(",").map((s) => s.trim()).filter(Boolean),
      tourUrl: v.tourUrl,
    }
    if (exts.items.some((e) => e.id === unitId)) exts.update(unitId, next)
    else exts.add(next)
    toast.success("Specifications saved")
    setSpecOpen(false)
  })

  const chartData = unitHistory.map((h) => ({ date: fmtDate(h.date, "d MMM yy"), price: h.price }))

  return (
    <PageShell>
      <div>
        <Button variant="ghost" size="small" leadingIcon={RiArrowLeftLine} onClick={() => router.push("/properties")}>Properties</Button>
      </div>
      <PageHeader title={unit.name} description={`${unit.siteName} · Floor ${unit.floor}`} />
      <div className="flex flex-wrap items-center gap-2">
        <Tag color={unitColor(unit.status)}>{unitLabel(unit.status)}</Tag>
        {allow("properties", "edit") && (
          <SelectBox
            label="Status"
            value={unit.status}
            onChange={(v) => { setUnitStatus(unit.id, v as UnitStatus); toast.success(`Status set to ${unitLabel(v as UnitStatus)}`) }}
            options={UNIT_STATUSES.map((s) => ({ value: s, label: unitLabel(s) }))}
            className="w-44"
          />
        )}
        <div className="flex flex-wrap gap-2 sm:ms-auto">
          <Button variant="secondary" onClick={() => setQuoteOpen(true)}>Quotation</Button>
          {allow("sales", "create") && unit.status === UnitStatus.Available && <LinkButton href={`/sales/bookings?unit=${unit.id}`} variant="primary">Book unit</LinkButton>}
          {allow("properties", "edit") && <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit</Button>}
          {allow("properties", "delete") && <Button variant="danger" onClick={() => setDelOpen(true)}>Delete</Button>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle title="Overview" />
          <p className="mb-3 text-body-regular text-text-secondary">{unit.description || "No description."}</p>
          <div className="grid grid-cols-1 gap-x-8 divide-y divide-border-button-default md:grid-cols-2 md:divide-y-0">
            <div className="divide-y divide-border-button-default">
              <KeyValue label="Price">{fmtMoney(unit.price)}</KeyValue>
              <KeyValue label="Size">{unit.size} sqft</KeyValue>
              <KeyValue label="Price per sqft">{fmtMoney(Math.round(unit.price / (unit.size || 1)))}</KeyValue>
              <KeyValue label="Bedrooms / baths">{unit.bedrooms} / {unit.bathrooms}</KeyValue>
            </div>
            <div className="divide-y divide-border-button-default">
              <KeyValue label="Facing">{unit.facing}</KeyValue>
              <KeyValue label="Buyer">{unit.buyerName ?? "-"}</KeyValue>
              <KeyValue label="Tenant">{tenant ? <Link className="underline" href={`/rentals/${tenant.id}`}>{tenant.name}</Link> : (unit.tenantName ?? "-")}</KeyValue>
              <KeyValue label="Tenure">{ext.tenure}</KeyValue>
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Specs and finishes" action={allow("properties", "edit") && <Button size="small" variant="secondary" onClick={() => setSpecOpen(true)}>Edit</Button>} />
          <div className="divide-y divide-border-button-default">
            <KeyValue label="Building">{ext.building || "-"}</KeyValue>
            <KeyValue label="Completion">{ext.completionYear}</KeyValue>
          </div>
          <p className="mt-3 text-body-regular text-text-secondary">{ext.finishes || "No finishes recorded."}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ext.amenities.map((a) => <Tag key={a} color="soft">{a}</Tag>)}
          </div>
          {ext.tourUrl && (
            <a href={ext.tourUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-body-medium text-text-primary underline">
              <RiLinksLine className="size-4" aria-hidden /> Virtual tour
            </a>
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle title="Photos and floor plan" hint="Placeholders until real media is uploaded." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {["Floor plan", ...ext.photos].map((p) => (
            <div key={p} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl bg-background-secondary-default text-text-secondary">
              <RiImageLine className="size-6" aria-hidden />
              <span className="text-caption-1-medium">{p}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Price history" />
          {unitHistory.length === 0 ? (
            <EmptyBlock title="No price changes yet" description="Use the price list to set a new price." />
          ) : (
            <>
              <SimpleLine data={chartData} xKey="date" lines={[{ key: "price", name: "Price" }]} format={fmtMoneyCompact} height={200} />
              <ul className="mt-3 divide-y divide-border-button-default">
                {[...unitHistory].reverse().map((h) => (
                  <li key={h.id} className="flex items-center justify-between py-2 text-body-regular">
                    <span className="text-text-secondary">{fmtDate(h.date)} · {h.note}</span>
                    <span className="text-body-medium text-text-primary">{fmtMoney(h.price)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
        <Card>
          <SectionTitle title="Bookings" />
          {unitBookings.length === 0 ? (
            <EmptyBlock title="No bookings" description="Bookings for this unit will appear here." />
          ) : (
            <ul className="divide-y divide-border-button-default">
              {unitBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2 py-2">
                  <span className="text-body-medium text-text-primary">{b.buyerName}<span className="ms-2 text-body-regular text-text-secondary">{fmtDate(b.bookingDate)}</span></span>
                  <Tag>{b.status}</Tag>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle title="Maintenance and work orders" />
        <MaintenanceBoard source="facility" unitName={unit.name} module="properties" defaultReporter="Facility team" />
      </Card>

      <UnitFormDialog unit={unit} isOpen={editOpen} onOpenChange={setEditOpen} />
      <QuotationDialog unit={unit} isOpen={quoteOpen} onOpenChange={setQuoteOpen} />
      <FormDialog isOpen={specOpen} onOpenChange={setSpecOpen} title="Specifications and finishes" onSubmit={saveSpecs} size="lg">
        <FInput control={form.control} name="building" label="Building / block" />
        <FInput control={form.control} name="tenure" label="Tenure" />
        <FInput control={form.control} name="completionYear" label="Completion year" />
        <FTextarea control={form.control} name="finishes" label="Finishes" />
        <FInput control={form.control} name="amenities" label="Amenities (comma separated)" />
        <FInput control={form.control} name="photos" label="Photo placeholders (comma separated)" />
        <FInput control={form.control} name="tourUrl" label="Virtual tour URL" />
      </FormDialog>
      <ConfirmDelete
        isOpen={delOpen}
        onOpenChange={setDelOpen}
        subject={`unit ${unit.name}`}
        onConfirm={() => { removeWithUndo(useProperties, unit.id, "Unit"); router.push("/properties") }}
      />
    </PageShell>
  )
}
