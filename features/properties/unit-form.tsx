"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "@/components/base/toast/toast"
import { useProperties, useSites } from "@/lib/store"
import { UnitStatus } from "@/types"
import type { PropertyUnit } from "@/types/properties"
import { UNIT_STATUSES, unitLabel } from "@/features/commercial/lib"
import { FInput, FNumber, FSelect, FTextarea, FormDialog } from "@/features/commercial/ui"

const unitSchema = z.object({
  siteName: z.string().min(1, "Choose a site"),
  name: z.string().min(3, "Unit name is required"),
  floor: z.number().min(0, "Invalid floor"),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  size: z.number().min(1, "Size is required"),
  facing: z.string().min(1, "Facing is required"),
  price: z.number().min(1, "Price is required"),
  status: z.string().min(1),
  description: z.string(),
})
type UnitValues = z.infer<typeof unitSchema>

const EMPTY: UnitValues = {
  siteName: "", name: "", floor: 1, bedrooms: 2, bathrooms: 1, size: 800, facing: "North", price: 500000,
  status: UnitStatus.Available, description: "",
}

export function useSiteOptions() {
  const sites = useSites((s) => s.items)
  const units = useProperties((s) => s.items)
  const names = Array.from(new Set([...sites.map((s) => s.name), ...units.map((u) => u.siteName)]))
  return names.sort().map((n) => ({ value: n, label: n }))
}

export function UnitFormDialog({
  unit, isOpen, onOpenChange,
}: { unit?: PropertyUnit | null; isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const { add, update } = useProperties()
  const siteOptions = useSiteOptions()
  const form = useForm<UnitValues>({ resolver: zodResolver(unitSchema), defaultValues: EMPTY })

  useEffect(() => {
    if (isOpen) form.reset(unit ? { ...EMPTY, ...unit, status: unit.status } : EMPTY)
  }, [isOpen, unit, form])

  const save = form.handleSubmit((v) => {
    const patch = { ...v, status: v.status as UnitStatus }
    if (unit) {
      update(unit.id, patch)
      toast.success("Unit updated")
    } else {
      add(patch)
      toast.success("Unit created")
    }
    onOpenChange(false)
  })

  return (
    <FormDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={unit ? "Edit unit" : "Add unit"}
      submitLabel={unit ? "Save changes" : "Create unit"}
      size="lg"
      onSubmit={save}
    >
      <FSelect control={form.control} name="siteName" label="Site" options={siteOptions} />
      <FInput control={form.control} name="name" label="Unit name" placeholder="Site - #05-12" />
      <div className="grid grid-cols-2 gap-3">
        <FNumber control={form.control} name="floor" label="Floor" />
        <FNumber control={form.control} name="size" label="Size (sqft)" />
        <FNumber control={form.control} name="bedrooms" label="Bedrooms" />
        <FNumber control={form.control} name="bathrooms" label="Bathrooms" />
        <FInput control={form.control} name="facing" label="Facing" />
        <FNumber control={form.control} name="price" label="Price (SGD)" step={1000} />
      </div>
      <FSelect control={form.control} name="status" label="Status" options={UNIT_STATUSES.map((s) => ({ value: s, label: unitLabel(s) }))} />
      <FTextarea control={form.control} name="description" label="Description" />
    </FormDialog>
  )
}

const bulkSchema = z.object({
  siteName: z.string().min(1, "Choose a site"),
  floorFrom: z.number().min(0),
  floorTo: z.number().min(0),
  perFloor: z.number().min(1, "At least 1").max(40, "Max 40 per floor"),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  size: z.number().min(1),
  basePrice: z.number().min(1, "Price is required"),
  floorPremium: z.number().min(0),
})
type BulkValues = z.infer<typeof bulkSchema>

/** Creates units for a range of floors with a price that rises per floor. */
export function BulkCreateDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const items = useProperties((s) => s.items)
  const add = useProperties((s) => s.add)
  const siteOptions = useSiteOptions()
  const form = useForm<BulkValues>({
    resolver: zodResolver(bulkSchema),
    defaultValues: { siteName: "", floorFrom: 1, floorTo: 3, perFloor: 4, bedrooms: 2, bathrooms: 1, size: 820, basePrice: 600000, floorPremium: 5000 },
  })

  const save = form.handleSubmit((v) => {
    if (v.floorTo < v.floorFrom) {
      form.setError("floorTo", { message: "Must be at least the start floor" })
      return
    }
    const existing = new Set(items.map((u) => u.name))
    let created = 0
    let skipped = 0
    for (let f = v.floorFrom; f <= v.floorTo; f++) {
      for (let n = 1; n <= v.perFloor; n++) {
        const name = `${v.siteName} - #${String(f).padStart(2, "0")}-${String(n).padStart(2, "0")}`
        if (existing.has(name)) { skipped++; continue }
        add({
          name, siteName: v.siteName, floor: f, bedrooms: v.bedrooms, bathrooms: v.bathrooms, size: v.size,
          facing: ["North", "East", "South", "West"][(n - 1) % 4], price: v.basePrice + (f - v.floorFrom) * v.floorPremium,
          status: UnitStatus.Available, description: "Bulk-created unit.",
        })
        created++
      }
    }
    toast.success(`Created ${created} unit${created === 1 ? "" : "s"}`, { description: skipped ? `${skipped} existing skipped` : undefined })
    onOpenChange(false)
  })

  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title="Bulk-create units" description="Generate units across floors of a building." submitLabel="Create units" size="lg" onSubmit={save}>
      <FSelect control={form.control} name="siteName" label="Site / building" options={siteOptions} />
      <div className="grid grid-cols-2 gap-3">
        <FNumber control={form.control} name="floorFrom" label="From floor" />
        <FNumber control={form.control} name="floorTo" label="To floor" />
        <FNumber control={form.control} name="perFloor" label="Units per floor" />
        <FNumber control={form.control} name="size" label="Size (sqft)" />
        <FNumber control={form.control} name="bedrooms" label="Bedrooms" />
        <FNumber control={form.control} name="bathrooms" label="Bathrooms" />
        <FNumber control={form.control} name="basePrice" label="Base price" step={1000} />
        <FNumber control={form.control} name="floorPremium" label="Premium per floor" step={500} />
      </div>
    </FormDialog>
  )
}
