"use client"

import { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { RiAddLine, RiDownloadLine, RiFileCopyLine, RiTeamLine, RiUploadLine } from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs"
import { Textarea } from "@/components/base/textarea/textarea"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useClients } from "@/lib/store"
import { useClientMeta } from "@/lib/store/commercial"
import { useCan } from "@/lib/store/session"
import type { Client } from "@/types/clients"
import type { ClientType } from "@/types/commercial-ext"
import { downloadCsv, fmtMoneyCompact, initials, parseCsv } from "@/features/commercial/lib"
import { Card, EmptyBlock, ListSkeleton, Pager, ResponsiveList, SelectBox, StatTile, Tag, Toolbar, useMounted, usePaged } from "@/features/commercial/ui"
import { CLIENT_TYPES, ClientFormDialog, useMetaOf } from "./client-form"
import { FollowUps, Opportunities, Templates } from "./crm-extras"

export function findDuplicates(clients: Client[]) {
  const groups: Client[][] = []
  const seen = new Set<string>()
  clients.forEach((a) => {
    if (seen.has(a.id)) return
    const match = clients.filter((b) => b.id !== a.id && !seen.has(b.id) && (b.email.toLowerCase() === a.email.toLowerCase() || b.companyName.toLowerCase() === a.companyName.toLowerCase() || b.phone === a.phone))
    if (match.length) { const g = [a, ...match]; g.forEach((x) => seen.add(x.id)); groups.push(g) }
  })
  return groups
}

function ImportDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const clients = useClients((s) => s.items)
  const [text, setText] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)
  const rows = useMemo(() => {
    const parsed = parseCsv(text)
    if (parsed.length < 2) return []
    const head = parsed[0].map((h) => h.trim().toLowerCase())
    const idx = (k: string) => head.indexOf(k)
    return parsed.slice(1).map((r) => {
      const get = (k: string) => (idx(k) >= 0 ? (r[idx(k)] ?? "").trim() : "")
      const row = { name: get("name"), company: get("company"), email: get("email"), phone: get("phone"), type: (get("type") || "b2b") as ClientType }
      const valid = !!row.name && /.+@.+\..+/.test(row.email)
      const dup = clients.some((c) => c.email.toLowerCase() === row.email.toLowerCase())
      return { ...row, valid, dup }
    })
  }, [text, clients])
  const importable = rows.filter((r) => r.valid && !r.dup)

  const doImport = () => {
    importable.forEach((r) => {
      const c = useClients.getState().add({ name: r.name, companyName: r.company || r.name, companyType: "", industry: "", phone: r.phone, email: r.email, address: "", uen: "", avatarInitials: initials(r.name), status: "lead", totalProjects: 0, totalSpent: 0, relationshipManager: "Unassigned", sinceYear: new Date().getFullYear(), notes: "Imported from CSV", contacts: [{ name: r.name, role: "Primary contact", phone: r.phone, email: r.email, isPrimary: true }], projectIds: [], documents: [], activityLogs: [] })
      useClientMeta.getState().add({ id: c.id, type: r.type, tags: ["Imported"], owner: "Unassigned" })
    })
    toast.success(`Imported ${importable.length} client(s)`, { description: rows.length - importable.length ? `${rows.length - importable.length} skipped` : undefined })
    setText("")
    onOpenChange(false)
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl">
      {({ close }) => (
        <>
          <ModalHeader title="Import clients from CSV" description="Columns: name, company, email, phone, type. Review the preview before importing." />
          <ModalBody>
            <div className="flex flex-col gap-3">
              <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText(await f.text()) }} />
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" leadingIcon={RiUploadLine} onClick={() => fileRef.current?.click()}>Choose file</Button>
                <Button variant="ghost" onClick={() => setText("name,company,email,phone,type\nJane Lim,Orchid Homes,jane@orchid.sg,+65-61234567,investor\nTom Ong,Ong Builders,tom@ong.sg,+65-62345678,b2b")}>Use sample</Button>
              </div>
              <Textarea aria-label="CSV content" label="CSV content" rows={5} value={text} onChange={setText} />
              {rows.length > 0 && (
                <ul className="max-h-56 divide-y divide-border-button-default overflow-y-auto rounded-2xl border border-border-button-default">
                  {rows.map((r, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 px-3 py-2 text-body-regular">
                      <span className="min-w-0 truncate text-text-primary">{r.name || "(no name)"} · {r.email || "(no email)"}</span>
                      <Tag color={!r.valid ? "rose" : r.dup ? "yellow" : "lime"}>{!r.valid ? "Invalid" : r.dup ? "Duplicate" : "Ready"}</Tag>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>Cancel</Button>
            <Button disabled={importable.length === 0} onClick={doImport}>Import {importable.length || ""}</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}

function DuplicatesDialog({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const clients = useClients((s) => s.items)
  const groups = useMemo(() => findDuplicates(clients), [clients])
  const merge = (keep: Client, drop: Client) => {
    const store = useClients.getState()
    store.update(keep.id, {
      contacts: [...keep.contacts, ...drop.contacts.filter((c) => !keep.contacts.some((k) => k.email === c.email))],
      projectIds: Array.from(new Set([...keep.projectIds, ...drop.projectIds])),
      documents: [...keep.documents, ...drop.documents],
      activityLogs: [...keep.activityLogs, ...drop.activityLogs],
      totalProjects: keep.totalProjects + drop.totalProjects,
      totalSpent: keep.totalSpent + drop.totalSpent,
    })
    store.remove(drop.id)
    toast.success(`Merged ${drop.companyName} into ${keep.companyName}`)
  }
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      {({ close }) => (
        <>
          <ModalHeader title="Duplicate clients" description="Matched on email, phone or company name." />
          <ModalBody>
            {groups.length === 0 ? <EmptyBlock title="No duplicates found" /> : (
              <ul className="flex flex-col gap-3">
                {groups.map((g) => (
                  <li key={g[0].id} className="rounded-2xl border border-border-button-default p-3">
                    {g.slice(1).map((d) => (
                      <div key={d.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-body-regular text-text-primary">{g[0].companyName} ({g[0].email}) and {d.companyName} ({d.email})</span>
                        <Button size="small" variant="secondary" onClick={() => merge(g[0], d)}>Merge into first</Button>
                      </div>
                    ))}
                  </li>
                ))}
              </ul>
            )}
          </ModalBody>
          <ModalFooter><Button variant="secondary" onClick={close}>Close</Button></ModalFooter>
        </>
      )}
    </Modal>
  )
}

function ClientsTab() {
  const router = useRouter()
  const clients = useClients((s) => s.items)
  const allow = useCan()
  const ready = useMounted()
  const metaOf = useMetaOf()
  const [search, setSearch] = useState("")
  const [type, setType] = useState("all")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("name")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState<Client | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [dupOpen, setDupOpen] = useState(false)
  const dupGroups = useMemo(() => findDuplicates(clients), [clients])

  const rows = useMemo(() => {
    const list = clients
      .filter((c) => (type === "all" ? true : metaOf(c).type === type))
      .filter((c) => (status === "all" ? true : c.status === status))
      .filter((c) => `${c.name} ${c.companyName} ${c.email} ${metaOf(c).tags.join(" ")}`.toLowerCase().includes(search.toLowerCase()))
    const cmp: Record<string, (a: Client, b: Client) => number> = {
      name: (a, b) => a.companyName.localeCompare(b.companyName),
      spent: (a, b) => b.totalSpent - a.totalSpent,
      since: (a, b) => a.sinceYear - b.sinceYear,
    }
    return [...list].sort(cmp[sort])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clients, type, status, search, sort, metaOf])
  const { slice, page, pages, setPage } = usePaged(rows, 8)
  const edit = (c: Client) => { setEditing(c); setFormOpen(true) }
  const acts = (c: Client) => (
    <div className="flex gap-1">
      {allow("clients", "edit") && <Button size="small" variant="ghost" onClick={() => edit(c)}>Edit</Button>}
      {allow("clients", "delete") && <Button size="small" variant="ghost" onClick={() => setDeleting(c)}>Delete</Button>}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        search={search} onSearch={(v) => { setSearch(v); setPage(1) }} placeholder="Search clients, contacts, tags"
        actions={
          <>
            <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={() => downloadCsv("clients.csv", [["name", "company", "email", "phone", "type", "status", "owner"], ...rows.map((c) => [c.name, c.companyName, c.email, c.phone, metaOf(c).type, c.status, metaOf(c).owner])])}>Export</Button>
            {allow("clients", "create") && (
              <>
                <Button variant="secondary" leadingIcon={RiUploadLine} onClick={() => setImportOpen(true)}>Import</Button>
                <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>New client</Button>
              </>
            )}
          </>
        }
      >
        <SelectBox label="Type" value={type} onChange={(v) => { setType(v); setPage(1) }} options={[{ value: "all", label: "All types" }, ...CLIENT_TYPES]} />
        <SelectBox label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1) }} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "lead", label: "Lead" }, { value: "inactive", label: "Inactive" }]} />
        <SelectBox label="Sort" value={sort} onChange={setSort} options={[{ value: "name", label: "Company" }, { value: "spent", label: "Highest value" }, { value: "since", label: "Longest client" }]} />
      </Toolbar>

      {dupGroups.length > 0 && (
        <button type="button" onClick={() => setDupOpen(true)} className="flex items-center gap-2 rounded-2xl bg-status-yellow-background px-4 py-2 text-start text-body-regular text-status-yellow-text">
          <RiFileCopyLine className="size-4 shrink-0" aria-hidden />
          {dupGroups.length} possible duplicate group(s) detected. Review and merge.
        </button>
      )}

      {!ready ? <ListSkeleton /> : rows.length === 0 ? (
        <EmptyBlock icon={RiTeamLine} title="No clients found" description="Adjust the filters or add a client." action={allow("clients", "create") ? <Button leadingIcon={RiAddLine} onClick={() => { setEditing(null); setFormOpen(true) }}>New client</Button> : undefined} />
      ) : (
        <>
          <ResponsiveList
            label="Clients"
            rows={slice}
            onRowAction={(c) => router.push(`/clients/${c.id}`)}
            columns={[
              { key: "c", header: "Client", cell: (c) => <span className="flex items-center gap-2"><Avatar size="sm" initials={c.avatarInitials} /><span><span className="block text-body-medium text-text-primary">{c.companyName}</span><span className="text-caption-1-medium text-text-secondary">{c.name}</span></span></span> },
              { key: "t", header: "Type", cell: (c) => <Tag color="soft">{CLIENT_TYPES.find((t) => t.value === metaOf(c).type)?.label ?? ""}</Tag> },
              { key: "o", header: "Owner", cell: (c) => metaOf(c).owner },
              { key: "v", header: "Value", cell: (c) => fmtMoneyCompact(c.totalSpent) },
              { key: "s", header: "Status", cell: (c) => <Tag>{c.status}</Tag> },
              { key: "a", header: "", cell: acts },
            ]}
            card={(c) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <button type="button" className="flex items-center gap-2 text-start" onClick={() => router.push(`/clients/${c.id}`)}>
                    <Avatar size="sm" initials={c.avatarInitials} />
                    <span><span className="block text-body-medium text-text-primary">{c.companyName}</span><span className="text-caption-1-medium text-text-secondary">{c.name}</span></span>
                  </button>
                  <Tag>{c.status}</Tag>
                </div>
                <div className="flex flex-wrap gap-1"><Tag color="soft">{metaOf(c).type}</Tag>{metaOf(c).tags.map((t) => <Tag key={t} color="neutral">{t}</Tag>)}</div>
                <p className="text-body-regular text-text-secondary">{metaOf(c).owner} · {fmtMoneyCompact(c.totalSpent)}</p>
                {acts(c)}
              </div>
            )}
          />
          <Pager page={page} pages={pages} onChange={setPage} />
        </>
      )}
      <ClientFormDialog client={editing} isOpen={formOpen} onOpenChange={setFormOpen} />
      <ImportDialog isOpen={importOpen} onOpenChange={setImportOpen} />
      <DuplicatesDialog isOpen={dupOpen} onOpenChange={setDupOpen} />
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={`client ${deleting?.companyName ?? ""}`} onConfirm={() => deleting && removeWithUndo(useClients, deleting.id, "Client")} />
    </div>
  )
}

export function ClientList() {
  const clients = useClients((s) => s.items)
  const metaOf = useMetaOf()
  const [tab, setTab] = useState("clients")
  const stats = useMemo(
    () => ({ total: clients.length, active: clients.filter((c) => c.status === "active").length, leads: clients.filter((c) => c.status === "lead").length, value: clients.reduce((a, c) => a + c.totalSpent, 0), investors: clients.filter((c) => metaOf(c).type === "investor").length }),
    [clients, metaOf],
  )
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Clients" value={stats.total} icon={RiTeamLine} />
        <StatTile label="Active" value={stats.active} />
        <StatTile label="Leads" value={stats.leads} />
        <StatTile label="Lifetime value" value={fmtMoneyCompact(stats.value)} />
      </div>
      <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <TabList aria-label="CRM views">
            <Tab id="clients">Clients</Tab><Tab id="followups">Follow-ups</Tab><Tab id="opportunities">Opportunities</Tab><Tab id="templates">Templates</Tab>
          </TabList>
        </div>
        <TabPanel id="clients"><ClientsTab /></TabPanel>
        <TabPanel id="followups"><Card><FollowUps /></Card></TabPanel>
        <TabPanel id="opportunities"><Opportunities /></TabPanel>
        <TabPanel id="templates"><Templates /></TabPanel>
      </Tabs>
    </div>
  )
}
