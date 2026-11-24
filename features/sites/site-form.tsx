"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch, type Resolver } from "react-hook-form"
import { z } from "zod"
import { notifyCreated, notifySaved } from "@/lib/crud"
import { useSites } from "@/lib/store"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import type { SiteWithGeo } from "@/features/core-kit/geo"
import { SITE_STATUSES } from "@/features/core-kit/status"
import { LocationPicker } from "@/features/map/location-picker"
import { SiteStatus } from "@/types"
import type { Site } from "@/types/sites"

const num = z.union([z.number(), z.nan()])

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter a site name"),
    address: z.string().trim().min(2, "Enter an address"),
    city: z.string().trim().min(2, "Enter a city"),
    state: z.string().trim().min(1, "Enter a region"),
    status: z.string().min(1, "Select a status"),
    budget: z.number().min(0, "Enter a budget"),
    startDate: z.string().min(1, "Pick a start date"),
    estimatedEndDate: z.string().min(1, "Pick an end date"),
    description: z.string().trim(),
    lat: num,
    lng: num,
  })
  .refine((v) => v.estimatedEndDate >= v.startDate, {
    path: ["estimatedEndDate"],
    message: "End date must be after the start date",
  })

type Values = z.infer<typeof schema>

function FormBody({ site, close }: { site?: Site; close: () => void }) {
  const { add, update } = useSites()
  const geo = site as SiteWithGeo | undefined
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      name: site?.name ?? "",
      address: site?.address ?? "",
      city: site?.city ?? "",
      state: site?.state ?? "",
      status: site?.status ?? SiteStatus.Planning,
      budget: site?.budget ?? 0,
      startDate: site?.startDate ?? "",
      estimatedEndDate: site?.estimatedEndDate ?? "",
      description: site?.description ?? "",
      lat: geo?.lat ?? NaN,
      lng: geo?.lng ?? NaN,
    },
  })
  const lat = useWatch({ control: form.control, name: "lat" })
  const lng = useWatch({ control: form.control, name: "lng" })

  const submit = form.handleSubmit((v) => {
    const { lat: la, lng: ln, ...rest } = v
    const geoPart = Number.isFinite(la) && Number.isFinite(ln) ? { lat: la, lng: ln } : {}
    if (site) {
      update(site.id, { ...rest, ...geoPart, status: rest.status as SiteStatus } as Partial<Site>)
      notifySaved(v.name)
    } else {
      add({
        ...rest,
        ...geoPart,
        status: rest.status as SiteStatus,
        progress: 0,
        projectCount: 0,
        workerCount: 0,
        spent: 0,
        projectIds: [],
      } as Omit<Site, "id">)
      notifyCreated(v.name)
    }
    close()
  })

  return (
    <FormShell
      title={site ? "Edit site" : "New site"}
      description="Click the map to drop the site pin, or type coordinates."
      submitLabel={site ? "Save changes" : "Create site"}
      onSubmit={submit}
      close={close}
    >
      <TextF control={form.control} name="name" label="Site name" isRequired />
      <TextF control={form.control} name="address" label="Address" />
      <FormGrid>
        <TextF control={form.control} name="city" label="City" />
        <TextF control={form.control} name="state" label="Region / state" />
        <SelF control={form.control} name="status" label="Status" options={toOptions(SITE_STATUSES)} />
        <NumF control={form.control} name="budget" label="Budget (SGD)" currency />
        <TextF control={form.control} name="startDate" label="Start date" type="date" />
        <TextF control={form.control} name="estimatedEndDate" label="Estimated end" type="date" />
      </FormGrid>
      <AreaF control={form.control} name="description" label="Description" />
      <LocationPicker
        lat={lat}
        lng={lng}
        onChange={(la, ln) => {
          form.setValue("lat", la, { shouldDirty: true })
          form.setValue("lng", ln, { shouldDirty: true })
        }}
      />
      <FormGrid>
        <NumF control={form.control} name="lat" label="Latitude" min={-90} max={90} />
        <NumF control={form.control} name="lng" label="Longitude" min={-180} max={180} />
      </FormGrid>
    </FormShell>
  )
}

export function SiteFormDialog({
  isOpen,
  onOpenChange,
  site,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  site?: Site
}) {
  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {(close) => <FormBody site={site} close={close} />}
    </FormDialog>
  )
}
