"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Resolver } from "react-hook-form"
import { z } from "zod"
import {
  RiAddLine, RiBookletLine, RiCloudyLine, RiDeleteBin6Line, RiEditLine, RiFoggyLine, RiRainyLine, RiSunLine,
  RiThunderstormsLine, RiTeamLine,
} from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useCan } from "@/lib/store/session"
import { useSiteDiary } from "@/lib/store/core"
import { AreaF, FormGrid, NumF, SelF, TextF, toOptions } from "@/features/core-kit/fields"
import { FormDialog, FormShell } from "@/features/core-kit/dialogs"
import { fmtDate, todayISO } from "@/features/core-kit/format"
import { Card, Empty, Pager, RowActions, SectionCard } from "@/features/core-kit/ui"
import { useListState } from "@/features/core-kit/use-list"
import type { DiaryEntry, Weather } from "@/types/core-ext"

const WEATHER: Weather[] = ["Sunny", "Cloudy", "Hazy", "Rain", "Storm"]
const WEATHER_ICON = { Sunny: RiSunLine, Cloudy: RiCloudyLine, Hazy: RiFoggyLine, Rain: RiRainyLine, Storm: RiThunderstormsLine }

const schema = z.object({
  date: z.string().min(1, "Pick a date"),
  weather: z.string().min(1, "Select the weather"),
  tempC: z.number().min(10, "Enter a temperature").max(50),
  headcount: z.number().min(0),
  workDone: z.string().trim().min(3, "Describe the work done"),
  delays: z.string().trim(),
  author: z.string().trim().min(2, "Enter the author"),
})
type Values = z.infer<typeof schema>

function DiaryForm({ siteId, entry, close }: { siteId: string; entry?: DiaryEntry; close: () => void }) {
  const { add, update } = useSiteDiary()
  const form = useForm<Values>({
    resolver: zodResolver(schema) as Resolver<Values>,
    defaultValues: {
      date: entry?.date ?? todayISO(),
      weather: entry?.weather ?? "Sunny",
      tempC: entry?.tempC ?? 31,
      headcount: entry?.headcount ?? 0,
      workDone: entry?.workDone ?? "",
      delays: entry?.delays ?? "",
      author: entry?.author ?? "",
    },
  })
  const submit = form.handleSubmit((v) => {
    const data = { ...v, weather: v.weather as Weather }
    if (entry) {
      update(entry.id, data)
      notifySaved("Diary entry")
    } else {
      add({ ...data, siteId })
      notifyCreated("Diary entry")
    }
    close()
  })
  return (
    <FormShell title={entry ? "Edit diary entry" : "New diary entry"} description="Daily log for the site." onSubmit={submit} close={close}>
      <FormGrid>
        <TextF control={form.control} name="date" label="Date" type="date" />
        <TextF control={form.control} name="author" label="Logged by" />
        <SelF control={form.control} name="weather" label="Weather" options={toOptions(WEATHER)} />
        <NumF control={form.control} name="tempC" label="Temperature (C)" min={10} max={50} />
        <NumF control={form.control} name="headcount" label="Headcount on site" />
      </FormGrid>
      <AreaF control={form.control} name="workDone" label="Work done" rows={3} />
      <AreaF control={form.control} name="delays" label="Delays or issues" rows={2} hint="Leave empty if none." />
    </FormShell>
  )
}

export function SiteDiary({ siteId }: { siteId: string }) {
  const allow = useCan()
  const { items } = useSiteDiary()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<DiaryEntry | undefined>()
  const [deleting, setDeleting] = useState<DiaryEntry | null>(null)

  const own = useMemo(() => items.filter((d) => d.siteId === siteId), [items, siteId])
  const list = useListState(own, {
    searchText: (d) => `${d.workDone} ${d.delays} ${d.author} ${d.date}`,
    defaultSort: "new",
    pageSize: 5,
    sorters: {
      new: (a, b) => b.date.localeCompare(a.date),
      old: (a, b) => a.date.localeCompare(b.date),
    },
  })

  return (
    <SectionCard
      title="Site diary"
      description="Daily log of weather, headcount and work done."
      action={
        allow("sites", "create") ? (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => { setEditing(undefined); setOpen(true) }}>
            Add entry
          </Button>
        ) : null
      }
    >
      <div className="flex flex-col gap-3">
        {list.pageItems.length === 0 ? (
          <Empty icon={RiBookletLine} title="No diary entries yet" description="Log the first day on site." />
        ) : (
          list.pageItems.map((d) => {
            const Icon = WEATHER_ICON[d.weather]
            return (
              <Card key={d.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-body-medium text-text-primary">{fmtDate(d.date, "EEE, d MMM yyyy")}</span>
                    <span className="text-caption-1-medium text-text-secondary">Logged by {d.author}</span>
                  </div>
                  <RowActions
                    label="Diary entry actions"
                    actions={[
                      { label: "Edit", icon: RiEditLine, hidden: !allow("sites", "edit"), onSelect: () => { setEditing(d); setOpen(true) } },
                      { label: "Delete", icon: RiDeleteBin6Line, danger: true, hidden: !allow("sites", "delete"), onSelect: () => setDeleting(d) },
                    ]}
                  />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-caption-1-medium text-text-secondary">
                  <span className="flex items-center gap-1"><Icon className="size-4" aria-hidden />{d.weather}, {d.tempC} C</span>
                  <span className="flex items-center gap-1"><RiTeamLine className="size-4" aria-hidden />{d.headcount} on site</span>
                </div>
                <p className="text-body-regular text-text-primary">{d.workDone}</p>
                {d.delays ? <p className="text-body-regular text-notification-error-foreground">Delay: {d.delays}</p> : null}
              </Card>
            )
          })
        )}
        <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
      </div>
      <FormDialog isOpen={open} onOpenChange={setOpen} size="lg">
        {(close) => <DiaryForm siteId={siteId} entry={editing} close={close} />}
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject="this diary entry"
        onConfirm={() => {
          if (deleting) removeWithUndo(useSiteDiary, deleting.id, "Diary entry")
          setDeleting(null)
        }}
      />
    </SectionCard>
  )
}
