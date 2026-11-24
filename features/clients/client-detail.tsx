"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { RiAddLine, RiArrowLeftLine, RiTeamLine } from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useClients, useProjects } from "@/lib/store"
import { useClientActivities, useClientMeta } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import type { ClientContact } from "@/types/clients"
import { PageHeader } from "@/features/shared/page-header"
import { fmtDate, fmtMoney } from "@/features/commercial/lib"
import { Card, EmptyBlock, FInput, FormDialog, KeyValue, LinkButton, PageShell, SectionTitle, Tag } from "@/features/commercial/ui"
import { CLIENT_TYPES, ClientFormDialog, useMetaOf } from "./client-form"
import { ActivityDialog, FollowUps, Opportunities, Templates, completeFollowUp } from "./crm-extras"

type ContactExt = ClientContact & { isDecisionMaker?: boolean }
const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  role: z.string().min(1, "Role is required"),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
})
type ContactValues = z.infer<typeof contactSchema>

export function ClientDetail({ clientId }: { clientId: string }) {
  const router = useRouter()
  const allow = useCan()
  const client = useClients((s) => s.items.find((c) => c.id === clientId))
  const update = useClients((s) => s.update)
  const projects = useProjects((s) => s.items)
  const acts = useClientActivities((s) => s.items)
  const metaStore = useClientMeta()
  const metaOf = useMetaOf()
  const [tab, setTab] = useState("overview")
  const [editOpen, setEditOpen] = useState(false)
  const [delOpen, setDelOpen] = useState(false)
  const [actOpen, setActOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [removeIdx, setRemoveIdx] = useState<number | null>(null)
  const form = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { name: "", role: "", phone: "", email: "" } })

  const contacts = useMemo(() => (client?.contacts ?? []) as ContactExt[], [client])
  useEffect(() => {
    if (contactOpen) form.reset(editingIdx !== null ? contacts[editingIdx] : { name: "", role: "", phone: "", email: "" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactOpen, editingIdx])

  const timeline = useMemo(() => {
    if (!client) return []
    const legacy = client.activityLogs.map((l) => ({ id: l.id, kind: l.type, title: l.title, notes: l.description, date: l.date, followUpDate: undefined as string | undefined, done: true, who: l.user, raw: undefined }))
    const mine = acts.filter((a) => a.clientId === client.id).map((a) => ({ id: a.id, kind: a.kind as string, title: a.title, notes: a.notes, date: a.date, followUpDate: a.followUpDate, done: !!a.followUpDone, who: "", raw: a }))
    return [...mine, ...legacy].sort((a, b) => b.date.localeCompare(a.date))
  }, [client, acts])

  if (!client) {
    return (
      <PageShell>
        <PageHeader title="Client not found" description="The requested client does not exist or was deleted." />
        <EmptyBlock icon={RiTeamLine} title="Client not found" action={<LinkButton href="/clients">Back to clients</LinkButton>} />
      </PageShell>
    )
  }
  const meta = metaOf(client)
  const clientProjects = projects.filter((p) => client.projectIds.includes(p.id))

  const setContacts = (next: ContactExt[]) => update(client.id, { contacts: next })
  const saveContact = form.handleSubmit((v) => {
    const next = [...contacts]
    if (editingIdx !== null) next[editingIdx] = { ...next[editingIdx], ...v }
    else next.push({ ...v, isPrimary: next.length === 0 })
    setContacts(next)
    toast.success("Contact saved")
    setContactOpen(false)
  })
  const toggle = (i: number, key: "isPrimary" | "isDecisionMaker", value: boolean) =>
    setContacts(contacts.map((c, idx) => (key === "isPrimary" ? { ...c, isPrimary: idx === i ? value : value ? false : c.isPrimary } : idx === i ? { ...c, [key]: value } : c)))
  const setNps = (n: number) => {
    if (metaStore.items.some((m) => m.id === client.id)) metaStore.update(client.id, { nps: n })
    else metaStore.add({ ...meta, nps: n })
    toast.success("Satisfaction score saved")
  }

  return (
    <PageShell>
      <div><Button variant="ghost" size="small" leadingIcon={RiArrowLeftLine} onClick={() => router.push("/clients")}>Clients</Button></div>
      <PageHeader title={client.companyName} description={`${client.name} · ${client.email} · ${client.phone}`} />
      <div className="flex flex-wrap items-center gap-2">
        <Avatar size="md" initials={client.avatarInitials} />
        <Tag>{client.status}</Tag>
        <Tag color="soft">{CLIENT_TYPES.find((t) => t.value === meta.type)?.label ?? meta.type}</Tag>
        {meta.tags.map((t) => <Tag key={t} color="neutral">{t}</Tag>)}
        <div className="flex flex-wrap gap-2 sm:ms-auto">
          {allow("clients", "create") && <Button leadingIcon={RiAddLine} onClick={() => setActOpen(true)}>Log activity</Button>}
          {allow("clients", "edit") && <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit</Button>}
          {allow("clients", "delete") && <Button variant="danger" onClick={() => setDelOpen(true)}>Delete</Button>}
        </div>
      </div>

      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <TabList aria-label="Client sections">
            <Tab id="overview">Overview</Tab><Tab id="contacts" count={contacts.length}>Contacts</Tab><Tab id="activity">Activity</Tab>
            <Tab id="opportunities">Opportunities</Tab><Tab id="comms">Communication</Tab><Tab id="documents">Documents</Tab>
          </TabList>
        </div>

        <TabPanel id="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <SectionTitle title="Company" />
              <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                <div className="divide-y divide-border-button-default">
                  <KeyValue label="Industry">{client.industry || "-"}</KeyValue>
                  <KeyValue label="Company type">{client.companyType || "-"}</KeyValue>
                  <KeyValue label="UEN">{client.uen || "-"}</KeyValue>
                </div>
                <div className="divide-y divide-border-button-default">
                  <KeyValue label="Account manager">{meta.owner}</KeyValue>
                  <KeyValue label="Client since">{client.sinceYear}</KeyValue>
                  <KeyValue label="Lifetime value">{fmtMoney(client.totalSpent)}</KeyValue>
                </div>
              </div>
              <p className="mt-3 text-body-regular text-text-secondary">{client.address}</p>
              <p className="mt-2 text-body-regular text-text-secondary">{client.notes}</p>
            </Card>
            <div className="flex flex-col gap-4">
              <Card>
                <SectionTitle title="Satisfaction (NPS)" />
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 11 }, (_, i) => (
                    <button key={i} type="button" disabled={!allow("clients", "edit")} onClick={() => setNps(i)} aria-label={`Score ${i}`} aria-pressed={meta.nps === i}
                      className={`size-9 rounded-xl text-body-medium ${meta.nps === i ? "bg-chart-1 text-text-white" : "bg-background-secondary-default text-text-secondary hover:bg-background-secondary-hover"}`}>{i}</button>
                  ))}
                </div>
              </Card>
              <Card>
                <SectionTitle title="Follow-ups" />
                <FollowUps clientId={client.id} />
              </Card>
            </div>
          </div>
          <Card className="mt-4">
            <SectionTitle title="Projects" />
            {clientProjects.length === 0 ? <EmptyBlock title="No linked projects" /> : (
              <ul className="divide-y divide-border-button-default">
                {clientProjects.map((p) => <li key={p.id} className="flex items-center justify-between py-2"><Link className="text-body-medium text-text-primary underline" href={`/projects/${p.id}`}>{p.name}</Link><Tag>{p.status}</Tag></li>)}
              </ul>
            )}
          </Card>
        </TabPanel>

        <TabPanel id="contacts">
          <Card>
            <SectionTitle title="Contacts" action={allow("clients", "edit") && <Button leadingIcon={RiAddLine} onClick={() => { setEditingIdx(null); setContactOpen(true) }}>Add contact</Button>} />
            {contacts.length === 0 ? <EmptyBlock icon={RiTeamLine} title="No contacts" /> : (
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {contacts.map((c, i) => (
                  <li key={`${c.email}-${i}`} className="flex flex-col gap-2 rounded-2xl border border-border-button-default p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><p className="text-body-medium text-text-primary">{c.name}</p><p className="text-body-regular text-text-secondary">{c.role}</p></div>
                      <div className="flex gap-1">{c.isPrimary && <Tag color="blue">Primary</Tag>}{c.isDecisionMaker && <Tag color="purple">Decision maker</Tag>}</div>
                    </div>
                    <p className="break-all text-body-regular text-text-secondary">{c.email} · {c.phone}</p>
                    {allow("clients", "edit") && (
                      <div className="flex flex-col gap-2">
                        <Checkbox isSelected={!!c.isPrimary} onChange={(v) => toggle(i, "isPrimary", v)}>Primary contact</Checkbox>
                        <Checkbox isSelected={!!c.isDecisionMaker} onChange={(v) => toggle(i, "isDecisionMaker", v)}>Decision maker</Checkbox>
                        <div className="flex gap-2">
                          <Button size="small" variant="secondary" onClick={() => { setEditingIdx(i); setContactOpen(true) }}>Edit</Button>
                          <Button size="small" variant="ghost" onClick={() => setRemoveIdx(i)}>Remove</Button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </TabPanel>

        <TabPanel id="activity">
          <Card>
            <SectionTitle title="Activity timeline" action={allow("clients", "create") && <Button leadingIcon={RiAddLine} onClick={() => setActOpen(true)}>Log activity</Button>} />
            {timeline.length === 0 ? <EmptyBlock title="No activity yet" description="Log calls, emails, meetings and notes." /> : (
              <ol className="relative ms-2 flex flex-col gap-4 border-s border-border-button-default ps-5">
                {timeline.map((t) => (
                  <li key={t.id} className="relative">
                    <span className="absolute -start-[27px] top-1.5 size-3 rounded-full bg-chart-1" aria-hidden />
                    <div className="flex flex-wrap items-center gap-2"><span className="text-body-medium text-text-primary">{t.title}</span><Tag color="soft">{t.kind}</Tag></div>
                    <p className="text-caption-1-medium text-text-secondary">{fmtDate(t.date)}{t.who ? ` · ${t.who}` : ""}</p>
                    {t.notes && <p className="mt-1 text-body-regular text-text-secondary">{t.notes}</p>}
                    {t.followUpDate && (
                      <p className="mt-1 flex items-center gap-2 text-body-regular text-text-secondary">
                        Follow-up {fmtDate(t.followUpDate)} <Tag>{t.done ? "done" : t.followUpDate < new Date().toISOString().slice(0, 10) ? "overdue" : "pending"}</Tag>
                        {!t.done && t.raw && allow("clients", "edit") && <Button size="xs" variant="secondary" onClick={() => completeFollowUp(t.raw!)}>Done</Button>}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </TabPanel>

        <TabPanel id="opportunities"><Opportunities clientId={client.id} /></TabPanel>
        <TabPanel id="comms"><Templates clientId={client.id} /></TabPanel>
        <TabPanel id="documents">
          <Card>
            {client.documents.length === 0 ? <EmptyBlock title="No documents" /> : (
              <ul className="divide-y divide-border-button-default">
                {client.documents.map((d) => <li key={d.id} className="flex items-center justify-between gap-2 py-2"><span className="min-w-0 truncate text-body-medium text-text-primary">{d.name}<span className="ms-2 text-body-regular text-text-secondary">{fmtDate(d.date)}</span></span><div className="flex gap-1"><Tag color="soft">{d.type}</Tag><Tag>{d.status}</Tag></div></li>)}
              </ul>
            )}
          </Card>
        </TabPanel>
      </Tabs>

      <ClientFormDialog client={client} isOpen={editOpen} onOpenChange={setEditOpen} />
      <ActivityDialog clientId={client.id} isOpen={actOpen} onOpenChange={setActOpen} />
      <FormDialog isOpen={contactOpen} onOpenChange={setContactOpen} title={editingIdx !== null ? "Edit contact" : "Add contact"} onSubmit={saveContact}>
        <FInput control={form.control} name="name" label="Name" />
        <FInput control={form.control} name="role" label="Role" />
        <FInput control={form.control} name="email" label="Email" type="email" />
        <FInput control={form.control} name="phone" label="Phone" type="tel" />
      </FormDialog>
      <ConfirmDelete isOpen={removeIdx !== null} onOpenChange={(o) => !o && setRemoveIdx(null)} subject={`contact ${removeIdx !== null ? contacts[removeIdx]?.name : ""}`} onConfirm={() => { if (removeIdx !== null) { setContacts(contacts.filter((_, i) => i !== removeIdx)); toast.success("Contact removed") } }} />
      <ConfirmDelete isOpen={delOpen} onOpenChange={setDelOpen} subject={`client ${client.companyName}`} onConfirm={() => { removeWithUndo(useClients, client.id, "Client"); router.push("/clients") }} />
    </PageShell>
  )
}
