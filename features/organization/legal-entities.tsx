"use client"

import { useMemo, useState } from "react"
import { RiAddLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Chip } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { CURRENCIES, MONTH_NAMES } from "@/constants/organization-ext"
import { useLegalEntities } from "@/lib/store/admin"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import type { LegalEntity } from "@/types/organization-ext"
import { FormDialog } from "./kit/form-dialog"
import { FormInput, FormSelect } from "./kit/form-fields"
import { ListTable, type ListColumn } from "./kit/list-table"
import { Panel } from "./kit/page-kit"
import { deleteAction, editAction, RowActions } from "./kit/row-actions"
import { useInitialLoading } from "./kit/use-loading"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  country: z.string().min(2, "Country is required"),
  currency: z.string().min(1),
  taxId: z.string().min(1, "Tax ID is required"),
  registrationNo: z.string(),
  fiscalYearStart: z.string().min(1),
  status: z.string().min(1),
})
type Values = z.infer<typeof schema>

const blank: Values = {
  name: "",
  country: "",
  currency: "SGD",
  taxId: "",
  registrationNo: "",
  fiscalYearStart: "1",
  status: "active",
}

export function LegalEntities() {
  const { items, add, update } = useLegalEntities()
  const allow = useCan()
  const loading = useInitialLoading()
  const [editing, setEditing] = useState<LegalEntity | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<LegalEntity | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: blank })

  const openForm = (entity: LegalEntity | null) => {
    setEditing(entity)
    form.reset(
      entity
        ? { ...entity, registrationNo: entity.registrationNo, fiscalYearStart: String(entity.fiscalYearStart) }
        : blank,
    )
    setOpen(true)
  }

  const columns = useMemo<ListColumn<LegalEntity>[]>(
    () => [
      {
        id: "name",
        header: "Entity",
        sortValue: (r) => r.name,
        render: (r) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body-medium text-text-primary">{r.name}</span>
            <span className="truncate text-caption-1-medium text-text-tertiary">{r.registrationNo}</span>
          </div>
        ),
      },
      { id: "country", header: "Country", sortValue: (r) => r.country, render: (r) => r.country },
      { id: "currency", header: "Currency", sortValue: (r) => r.currency, render: (r) => r.currency },
      { id: "tax", header: "Tax ID", render: (r) => r.taxId },
      { id: "fy", header: "Fiscal year starts", render: (r) => MONTH_NAMES[r.fiscalYearStart - 1] },
      {
        id: "status",
        header: "Status",
        sortValue: (r) => r.status,
        render: (r) => (
          <Chip variant="caption" color={r.status === "active" ? "lime" : "neutral"}>
            {r.status === "active" ? "Active" : "Dormant"}
          </Chip>
        ),
      },
    ],
    [],
  )

  return (
    <Panel
      title="Legal entities"
      description="Subsidiaries and branches, each with its own country, currency, tax ID and fiscal year."
      actions={
        allow("organization", "create") && (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => openForm(null)}>
            Add entity
          </Button>
        )
      }
    >
      <ListTable
        label="Legal entities"
        rows={items}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={6}
        isLoading={loading}
        emptyTitle="No legal entities"
        emptyDescription="Add your company and subsidiaries to report by entity."
        actions={(r) => (
          <RowActions
            name={r.name}
            actions={[
              editAction(() => openForm(r), !allow("organization", "edit")),
              deleteAction(() => setDeleting(r), !allow("organization", "delete")),
            ]}
          />
        )}
      />
      <FormDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={editing ? "Edit legal entity" : "Add legal entity"}
        form={form}
        onValid={(v) => {
          const data = {
            ...v,
            currency: v.currency as LegalEntity["currency"],
            fiscalYearStart: Number(v.fiscalYearStart),
            status: v.status as LegalEntity["status"],
          }
          if (editing) {
            update(editing.id, data)
            logAudit("update", "Legal entity", `Updated ${v.name}`)
            notifySaved("Legal entity")
          } else {
            add(data)
            logAudit("create", "Legal entity", `Added ${v.name} (${v.country})`)
            notifyCreated("Legal entity")
          }
        }}
      >
        <FormInput control={form.control} name="name" label="Entity name" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput control={form.control} name="country" label="Country" />
          <FormSelect
            control={form.control}
            name="currency"
            label="Currency"
            options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} - ${c.name}` }))}
          />
          <FormInput control={form.control} name="taxId" label="Tax ID" />
          <FormInput control={form.control} name="registrationNo" label="Registration no." />
          <FormSelect
            control={form.control}
            name="fiscalYearStart"
            label="Fiscal year starts"
            options={MONTH_NAMES.map((m, i) => ({ value: String(i + 1), label: m }))}
          />
          <FormSelect
            control={form.control}
            name="status"
            label="Status"
            options={[
              { value: "active", label: "Active" },
              { value: "dormant", label: "Dormant" },
            ]}
          />
        </div>
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`entity ${deleting?.name ?? ""}`}
        onConfirm={() => {
          if (deleting) {
            removeWithUndo(useLegalEntities, deleting.id, "Legal entity")
            logAudit("delete", "Legal entity", `Removed ${deleting.name}`)
          }
        }}
      />
    </Panel>
  )
}

