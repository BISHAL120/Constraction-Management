"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "@/components/base/toast/toast"
import { useClients, useOrgUsers } from "@/lib/store"
import { useClientMeta } from "@/lib/store/commercial"
import type { Client } from "@/types/clients"
import type { ClientMeta, ClientType } from "@/types/commercial-ext"
import { initials } from "@/features/commercial/lib"
import { FInput, FSelect, FTextarea, FormDialog } from "@/features/commercial/ui"

export const CLIENT_TYPES: { value: ClientType; label: string }[] = [
  { value: "buyer", label: "Buyer" }, { value: "tenant", label: "Tenant" }, { value: "b2b", label: "B2B client" }, { value: "investor", label: "Investor" },
]

export function useMetaOf() {
  const metas = useClientMeta((s) => s.items)
  return (c: Client): ClientMeta => metas.find((m) => m.id === c.id) ?? { id: c.id, type: "b2b", tags: [], owner: c.relationshipManager }
}

const schema = z.object({
  name: z.string().min(2, "Contact name is required"),
  companyName: z.string().min(2, "Company is required"),
  companyType: z.string(),
  industry: z.string(),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email("Valid email required"),
  address: z.string(),
  uen: z.string(),
  status: z.string(),
  type: z.string(),
  owner: z.string().min(1, "Owner is required"),
  tags: z.string(),
  notes: z.string(),
})
type Values = z.infer<typeof schema>
const EMPTY: Values = { name: "", companyName: "", companyType: "", industry: "", phone: "", email: "", address: "", uen: "", status: "lead", type: "b2b", owner: "", tags: "", notes: "" }

export function ClientFormDialog({
  client, isOpen, onOpenChange,
}: { client?: Client | null; isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const { items, add, update } = useClients()
  const metaStore = useClientMeta()
  const users = useOrgUsers((s) => s.items)
  const metaOf = useMetaOf()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY })
  const email = form.watch("email")
  const company = form.watch("companyName")
  const dup = items.find((c) => c.id !== client?.id && ((email && c.email.toLowerCase() === email.toLowerCase()) || (company.length > 3 && c.companyName.toLowerCase() === company.toLowerCase())))

  useEffect(() => {
    if (!isOpen) return
    if (client) {
      const m = metaOf(client)
      form.reset({ ...EMPTY, ...client, type: m.type, owner: m.owner, tags: m.tags.join(", "), website: undefined } as Values)
    } else form.reset(EMPTY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, client])

  const save = form.handleSubmit((v) => {
    const tags = v.tags.split(",").map((t) => t.trim()).filter(Boolean)
    const base = { name: v.name, companyName: v.companyName, companyType: v.companyType, industry: v.industry, phone: v.phone, email: v.email, address: v.address, uen: v.uen, status: v.status as Client["status"], notes: v.notes, relationshipManager: v.owner, avatarInitials: initials(v.name) }
    let id = client?.id
    if (client) {
      update(client.id, base)
    } else {
      const created = add({ ...base, sinceYear: new Date().getFullYear(), totalProjects: 0, totalSpent: 0, contacts: [{ name: v.name, role: "Primary contact", phone: v.phone, email: v.email, isPrimary: true }], projectIds: [], documents: [], activityLogs: [] })
      id = created.id
    }
    const meta = { type: v.type as ClientType, owner: v.owner, tags }
    if (id) {
      if (metaStore.items.some((m) => m.id === id)) metaStore.update(id, meta)
      else metaStore.add({ id, ...meta })
    }
    toast.success(client ? "Client updated" : "Client created")
    onOpenChange(false)
  })

  return (
    <FormDialog isOpen={isOpen} onOpenChange={onOpenChange} title={client ? "Edit client" : "New client"} size="lg" submitLabel={client ? "Save changes" : "Create client"} onSubmit={save}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FInput control={form.control} name="companyName" label="Company" />
        <FInput control={form.control} name="name" label="Primary contact" />
        <FInput control={form.control} name="email" label="Email" type="email" />
        <FInput control={form.control} name="phone" label="Phone" type="tel" />
        <FSelect control={form.control} name="type" label="Client type" options={CLIENT_TYPES} />
        <FSelect control={form.control} name="status" label="Status" options={[{ value: "lead", label: "Lead" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        <FSelect control={form.control} name="owner" label="Account manager" options={Array.from(new Set([...users.map((u) => u.name), client?.relationshipManager ?? ""].filter(Boolean))).map((n) => ({ value: n, label: n }))} />
        <FInput control={form.control} name="tags" label="Tags (comma separated)" />
        <FInput control={form.control} name="industry" label="Industry" />
        <FInput control={form.control} name="companyType" label="Company type" />
        <FInput control={form.control} name="uen" label="UEN" />
        <FInput control={form.control} name="address" label="Address" />
      </div>
      {dup && (
        <p role="alert" className="rounded-xl bg-status-yellow-background px-3 py-2 text-body-regular text-status-yellow-text">
          Possible duplicate of {dup.companyName} ({dup.email}). You can still save.
        </p>
      )}
      <FTextarea control={form.control} name="notes" label="Notes" />
    </FormDialog>
  )
}
