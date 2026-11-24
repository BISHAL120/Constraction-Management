"use client"

import { useMemo, useState } from "react"
import { RiAddLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/base/buttons/button"
import { Switch } from "@/components/base/switch/switch"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { ROLE_LIST } from "@/constants/organization-ext"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useFormatMoney } from "@/lib/format"
import { useApprovalRules } from "@/lib/store/admin"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import type { ApprovalRule } from "@/types/organization-ext"
import type { UserRole } from "@/types"
import { FormDialog } from "./kit/form-dialog"
import { FormNumber, FormSelect, FormSwitch, FormInput } from "./kit/form-fields"
import { ListTable, type ListColumn } from "./kit/list-table"
import { Panel } from "./kit/page-kit"
import { deleteAction, editAction, RowActions } from "./kit/row-actions"
import { useInitialLoading } from "./kit/use-loading"
import { RoleBadge } from "./role-badge"

const SCOPES: { value: ApprovalRule["scope"]; label: string }[] = [
  { value: "expense", label: "Expenses" },
  { value: "purchase-order", label: "Purchase orders" },
  { value: "change-order", label: "Change orders" },
  { value: "leave", label: "Leave requests" },
  { value: "contract", label: "Vendor contracts" },
]

const schema = z
  .object({
    name: z.string().min(2, "Name is required"),
    scope: z.string().min(1),
    minAmount: z.number().min(0, "Cannot be negative"),
    maxAmount: z.number().nullable(),
    approverRole: z.string().min(1),
    secondApproverRole: z.string(),
    active: z.boolean(),
  })
  .refine((v) => v.maxAmount === null || Number.isNaN(v.maxAmount) || v.maxAmount > v.minAmount, {
    message: "Upper limit must be above the lower limit",
    path: ["maxAmount"],
  })
type Values = z.infer<typeof schema>
const blank: Values = {
  name: "",
  scope: "expense",
  minAmount: 0,
  maxAmount: null,
  approverRole: "Admin",
  secondApproverRole: "none",
  active: true,
}

export function ApprovalsConfig() {
  const { items, add, update } = useApprovalRules()
  const allow = useCan()
  const money = useFormatMoney()
  const loading = useInitialLoading()
  const [editing, setEditing] = useState<ApprovalRule | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<ApprovalRule | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: blank })
  const canEdit = allow("organization", "edit")

  const openForm = (r: ApprovalRule | null) => {
    setEditing(r)
    form.reset(
      r
        ? { ...r, secondApproverRole: r.secondApproverRole ?? "none" }
        : blank,
    )
    setOpen(true)
  }

  const columns = useMemo<ListColumn<ApprovalRule>[]>(
    () => [
      {
        id: "name",
        header: "Rule",
        sortValue: (r) => r.name,
        render: (r) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body-medium text-text-primary">{r.name}</span>
            <span className="text-caption-1-medium text-text-tertiary">
              {SCOPES.find((s) => s.value === r.scope)?.label}
            </span>
          </div>
        ),
      },
      {
        id: "range",
        header: "Amount",
        sortValue: (r) => r.minAmount,
        render: (r) => (r.maxAmount === null ? `Over ${money(r.minAmount)}` : `${money(r.minAmount)} to ${money(r.maxAmount)}`),
      },
      { id: "approver", header: "Approver", render: (r) => <RoleBadge role={r.approverRole} /> },
      {
        id: "second",
        header: "Second approver",
        render: (r) => (r.secondApproverRole ? <RoleBadge role={r.secondApproverRole} /> : <span className="text-text-tertiary">None</span>),
      },
      {
        id: "active",
        header: "Active",
        sortValue: (r) => Number(r.active),
        render: (r) => (
          <Switch
            aria-label={`${r.name} active`}
            size="sm"
            isSelected={r.active}
            isDisabled={!canEdit}
            onChange={(v) => {
              update(r.id, { active: v })
              logAudit("update", "Approval rule", `${v ? "Enabled" : "Disabled"} ${r.name}`)
            }}
          />
        ),
      },
    ],
    [money, canEdit, update],
  )

  return (
    <Panel
      title="Approval workflow"
      description="Route requests to an approver by amount. The first matching active rule applies."
      actions={
        allow("organization", "create") && (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => openForm(null)}>
            Add rule
          </Button>
        )
      }
    >
      <ListTable
        label="Approval rules"
        rows={items}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={loading}
        defaultSort={{ id: "range", dir: "asc" }}
        emptyTitle="No approval rules"
        emptyDescription="Without rules every request is approved automatically."
        actions={(r) => (
          <RowActions
            name={r.name}
            actions={[editAction(() => openForm(r), !canEdit), deleteAction(() => setDeleting(r), !allow("organization", "delete"))]}
          />
        )}
      />
      <FormDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={editing ? "Edit approval rule" : "Add approval rule"}
        form={form}
        onValid={(v) => {
          const data: Omit<ApprovalRule, "id"> = {
            name: v.name,
            scope: v.scope as ApprovalRule["scope"],
            minAmount: v.minAmount,
            maxAmount: v.maxAmount === null || Number.isNaN(v.maxAmount) ? null : v.maxAmount,
            approverRole: v.approverRole as UserRole,
            secondApproverRole: v.secondApproverRole === "none" ? undefined : (v.secondApproverRole as UserRole),
            active: v.active,
          }
          if (editing) {
            update(editing.id, data)
            logAudit("update", "Approval rule", `Edited ${v.name}`)
            notifySaved("Approval rule")
          } else {
            add(data)
            logAudit("create", "Approval rule", `Added ${v.name}`)
            notifyCreated("Approval rule")
          }
        }}
      >
        <FormInput control={form.control} name="name" label="Rule name" />
        <FormSelect control={form.control} name="scope" label="Applies to" options={SCOPES} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormNumber control={form.control} name="minAmount" label="From amount" minValue={0} />
          <FormNumber control={form.control} name="maxAmount" label="Up to amount" hint="Leave empty for no upper limit" minValue={0} />
          <FormSelect
            control={form.control}
            name="approverRole"
            label="Approver"
            options={ROLE_LIST.map((r) => ({ value: r, label: r }))}
          />
          <FormSelect
            control={form.control}
            name="secondApproverRole"
            label="Second approver"
            options={[{ value: "none", label: "None" }, ...ROLE_LIST.map((r) => ({ value: r, label: r }))]}
          />
        </div>
        <FormSwitch control={form.control} name="active" label="Rule is active" />
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`rule ${deleting?.name ?? ""}`}
        onConfirm={() => {
          if (deleting) {
            removeWithUndo(useApprovalRules, deleting.id, "Approval rule")
            logAudit("delete", "Approval rule", `Removed ${deleting.name}`)
          }
        }}
      />
    </Panel>
  )
}
