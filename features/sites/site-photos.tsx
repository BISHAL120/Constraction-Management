"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import { RiAddLine, RiCameraLine, RiDeleteBin6Line, RiImageLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { IconButton } from "@/components/base/buttons/icon-button"
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, removeWithUndo } from "@/lib/crud"
import { useCan } from "@/lib/store/session"
import { useSitePhotos } from "@/lib/store/core"
import { FormGrid, NumF, TextF } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { Empty, SectionCard } from "@/features/core-kit/ui"
import type { SitePhoto } from "@/types/core-ext"

/** Mock "photos": tinted tiles, since nothing is uploaded. */
const TONES = [
  "bg-chart-1/40", "bg-chart-2/40", "bg-chart-3/40", "bg-chart-4/40", "bg-chart-5/40", "bg-chart-6/40",
  "bg-chart-7/40", "bg-chart-8/40",
]

function Tile({ photo, className }: { photo: SitePhoto; className?: string }) {
  return (
    <div className={`flex items-center justify-center ${TONES[photo.tone % TONES.length]} ${className ?? ""}`}>
      <RiImageLine className="size-8 text-foreground-icon-secondary" aria-hidden />
    </div>
  )
}

const schema = z.object({
  caption: z.string().trim().min(2, "Add a caption"),
  area: z.string().trim().min(1, "Enter the area"),
  date: z.string().min(1, "Pick a date"),
  author: z.string().trim().min(2, "Enter your name"),
  tone: z.number().min(0).max(7),
})
type Values = z.infer<typeof schema>

function PhotoForm({ siteId, close }: { siteId: string; close: () => void }) {
  const { add } = useSitePhotos()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: { caption: "", area: "", date: todayISO(), author: "", tone: 0 },
  })
  const submit = form.handleSubmit((v) => {
    add({ ...v, siteId })
    notifyCreated("Photo")
    close()
  })
  return (
    <FormShell title="Add progress photo" description="Mock upload: a placeholder tile is stored, no file is sent." submitLabel="Add photo" onSubmit={submit} close={close}>
      <TextF control={form.control} name="caption" label="Caption" />
      <FormGrid>
        <TextF control={form.control} name="area" label="Area / block" />
        <TextF control={form.control} name="date" label="Date taken" type="date" />
        <TextF control={form.control} name="author" label="Taken by" />
        <NumF control={form.control} name="tone" label="Tile colour (0-7)" min={0} max={7} />
      </FormGrid>
    </FormShell>
  )
}

export function SitePhotos({ siteId }: { siteId: string }) {
  const allow = useCan()
  const { items } = useSitePhotos()
  const [adding, setAdding] = useState(false)
  const [viewing, setViewing] = useState<SitePhoto | null>(null)
  const [deleting, setDeleting] = useState<SitePhoto | null>(null)

  const groups = useMemo(() => {
    const own = items.filter((p) => p.siteId === siteId).sort((a, b) => b.date.localeCompare(a.date))
    const m = new Map<string, SitePhoto[]>()
    own.forEach((p) => m.set(p.date, [...(m.get(p.date) ?? []), p]))
    return [...m.entries()]
  }, [items, siteId])

  return (
    <SectionCard
      title="Progress photos"
      description="Timeline of site photos by date."
      action={
        allow("sites", "create") ? (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => setAdding(true)}>
            Add photo
          </Button>
        ) : null
      }
    >
      {groups.length === 0 ? (
        <Empty icon={RiCameraLine} title="No photos yet" description="Add a progress photo to start the timeline." />
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map(([date, photos]) => (
            <div key={date} className="flex flex-col gap-2">
              <h3 className="text-body-medium text-text-secondary">{fmtDate(date, "EEEE, d MMMM yyyy")}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((p) => (
                  <div key={p.id} className="group relative overflow-hidden rounded-2xl border border-border-button-default">
                    <button type="button" onClick={() => setViewing(p)} className="block w-full cursor-pointer text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                      <Tile photo={p} className="aspect-4/3 w-full" />
                      <div className="flex flex-col p-2">
                        <span className="truncate text-body-medium text-text-primary">{p.caption}</span>
                        <span className="truncate text-caption-1-medium text-text-secondary">{p.area}</span>
                      </div>
                    </button>
                    {allow("sites", "delete") ? (
                      <IconButton
                        icon={RiDeleteBin6Line}
                        size="small"
                        aria-label={`Delete photo ${p.caption}`}
                        className="absolute end-2 top-2"
                        onClick={() => setDeleting(p)}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <FormDialog isOpen={adding} onOpenChange={setAdding}>
        {(close) => <PhotoForm siteId={siteId} close={close} />}
      </FormDialog>
      <Modal isOpen={!!viewing} onOpenChange={(o) => !o && setViewing(null)} size="lg">
        {viewing ? (
          <>
            <ModalHeader title={viewing.caption} description={`${viewing.area} - ${fmtDate(viewing.date)} - ${viewing.author}`} />
            <ModalBody>
              <Tile photo={viewing} className="aspect-video w-full rounded-2xl" />
            </ModalBody>
          </>
        ) : (
          <span />
        )}
      </Modal>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject="this photo"
        onConfirm={() => {
          if (deleting) removeWithUndo(useSitePhotos, deleting.id, "Photo")
          setDeleting(null)
        }}
      />
    </SectionCard>
  )
}
