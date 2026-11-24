"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiAddLine,
  RiBuilding2Line,
  RiContactsBookLine,
  RiFileTextLine,
  RiMapPin2Line,
  RiToolsLine,
  RiTruckLine,
  RiUserLine,
} from "@remixicon/react"
import type { Key } from "react-aria-components"
import {
  CommandPalette,
  CommandPaletteItem,
  CommandPaletteSection,
} from "@/components/base/command-palette/command-palette"
import { NAV_ITEMS } from "@/components/app-sidebar"
import {
  useClients,
  useDocuments,
  useProjects,
  useProperties,
  useSites,
  useVendors,
  useWorkers,
} from "@/lib/store"
import { can, useSession } from "@/lib/store/session"

interface Entry {
  id: string
  label: string
  hint?: string
  href: string
  icon: typeof RiUserLine
  section: string
  haystack: string
}

const PER_SECTION = 5

/** Global search (Cmd/Ctrl+K): pages, quick actions and records from every store. */
export function CommandMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter()
  const role = useSession((s) => s.role)
  const [query, setQuery] = useState("")
  const projects = useProjects((s) => s.items)
  const sites = useSites((s) => s.items)
  const workers = useWorkers((s) => s.items)
  const clients = useClients((s) => s.items)
  const vendors = useVendors((s) => s.items)
  const units = useProperties((s) => s.items)
  const documents = useDocuments((s) => s.items)

  const entries = useMemo<Entry[]>(() => {
    const mk = (
      section: string,
      icon: Entry["icon"],
      list: { id: string; label: string; hint?: string; href: string }[],
    ): Entry[] =>
      list.map((e) => ({
        ...e,
        icon,
        section,
        id: `${section}:${e.id}`,
        haystack: `${e.label} ${e.hint ?? ""} ${e.id}`.toLowerCase(),
      }))
    return [
      ...mk("Projects", RiToolsLine, projects.map((p) => ({ id: p.id, label: p.name, hint: p.siteName, href: `/projects/${p.id}` }))),
      ...mk("Sites", RiMapPin2Line, sites.map((s) => ({ id: s.id, label: s.name, hint: `${s.city} - ${s.status}`, href: `/sites/${s.id}` }))),
      ...mk("Workers", RiUserLine, workers.map((w) => ({ id: w.id, label: w.name, hint: `${w.role} - ${w.currentSite || "Unassigned"}`, href: `/workers/${w.id}` }))),
      ...mk("Clients", RiContactsBookLine, clients.map((c) => ({ id: c.id, label: c.name, hint: c.companyName, href: `/clients/${c.id}` }))),
      ...mk("Vendors", RiTruckLine, vendors.map((v) => ({ id: v.id, label: v.name, hint: v.tradeType, href: `/vendors/${v.id}` }))),
      ...mk("Units", RiBuilding2Line, units.map((u) => ({ id: u.id, label: u.name, hint: `${u.siteName} - ${u.status}`, href: `/properties/${u.id}` }))),
      ...mk("Documents", RiFileTextLine, documents.map((d) => ({ id: d.id, label: d.name, hint: d.siteName, href: `/documents/${d.id}` }))),
    ]
  }, [projects, sites, workers, clients, vendors, units, documents])

  const pages = useMemo(() => NAV_ITEMS.filter((i) => can(role, i.module, "view")), [role])
  const actions = useMemo(
    () =>
      [
        { id: "new-project", label: "Create project", href: "/projects/new", module: "projects" as const },
      ].filter((a) => can(role, a.module, "create")),
    [role],
  )

  const q = query.trim().toLowerCase()
  const matched = useMemo(() => {
    if (!q) return []
    const bySection = new Map<string, Entry[]>()
    for (const e of entries) {
      if (!e.haystack.includes(q)) continue
      const arr = bySection.get(e.section) ?? []
      if (arr.length < PER_SECTION) arr.push(e)
      bySection.set(e.section, arr)
    }
    return [...bySection.entries()]
  }, [entries, q])

  const matchedPages = q ? pages.filter((p) => p.label.toLowerCase().includes(q)) : pages
  const matchedActions = q ? actions.filter((a) => a.label.toLowerCase().includes(q)) : actions

  const hrefs = useMemo(() => {
    const m = new Map<string, string>()
    pages.forEach((p) => m.set(`page:${p.href}`, p.href))
    actions.forEach((a) => m.set(`action:${a.id}`, a.href))
    entries.forEach((e) => m.set(e.id, e.href))
    return m
  }, [pages, actions, entries])

  const go = (key: Key) => {
    const href = hrefs.get(String(key))
    if (!href) return
    onOpenChange(false)
    setQuery("")
    router.push(href)
  }

  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setQuery("")
      }}
      aria-label="Search"
      placeholder="Search projects, sites, workers, clients, vendors, units, documents..."
      inputValue={query}
      onInputChange={setQuery}
      filter={null}
      onAction={go}
      emptyState="No results found"
    >
      {matchedActions.length > 0 && (
        <CommandPaletteSection title="Quick actions">
          {matchedActions.map((a) => (
            <CommandPaletteItem key={a.id} id={`action:${a.id}`} icon={RiAddLine} textValue={a.label}>
              {a.label}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      )}
      {matchedPages.length > 0 && (
        <CommandPaletteSection title="Go to">
          {matchedPages.slice(0, q ? 6 : undefined).map((p) => (
            <CommandPaletteItem key={p.href} id={`page:${p.href}`} icon={p.icon} textValue={p.label}>
              {p.label}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      )}
      {matched.map(([section, list]) => (
        <CommandPaletteSection key={section} title={section}>
          {list.map((e) => (
            <CommandPaletteItem key={e.id} id={e.id} icon={e.icon} description={e.hint} textValue={`${e.label} ${e.hint ?? ""}`}>
              {e.label}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      ))}
    </CommandPalette>
  )
}
