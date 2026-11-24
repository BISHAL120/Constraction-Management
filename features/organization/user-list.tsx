"use client"

import { useMemo, useState } from "react"
import { RiAddLine, RiUserForbidLine, RiUserFollowLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Avatar } from "@/components/base/avatar/avatar"
import { Chip } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { SearchField } from "@/components/base/search-field/search-field"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { ROLE_LIST } from "@/constants/organization-ext"
import { notifySaved, removeWithUndo } from "@/lib/crud"
import { useFormatDate } from "@/lib/format"
import { useOrgUsers } from "@/lib/store"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import type { OrgUser } from "@/types/organization"
import { UserRole } from "@/types"
import { FormDialog } from "./kit/form-dialog"
import { FilterSelect, FormInput, FormSelect } from "./kit/form-fields"
import { ListTable, type ListColumn } from "./kit/list-table"
import { Panel, Toolbar } from "./kit/page-kit"
import { editAction, deleteAction, RowActions } from "./kit/row-actions"
import { useInitialLoading } from "./kit/use-loading"
import { RoleBadge } from "./role-badge"

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.email("Enter a valid email"),
  role: z.string().min(1),
  department: z.string().min(1, "Department is required"),
})
type Values = z.infer<typeof schema>
const blank: Values = { name: "", email: "", role: UserRole.Worker, department: "" }

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

export function UserList() {
  const { items, add, update } = useOrgUsers()
  const allow = useCan()
  const fmtDate = useFormatDate()
  const loading = useInitialLoading()
  const [query, setQuery] = useState("")
  const [role, setRole] = useState("all")
  const [status, setStatus] = useState("all")
  const [editing, setEditing] = useState<OrgUser | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<OrgUser | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: blank })

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter(
      (u) =>
        (role === "all" || u.role === role) &&
        (status === "all" || u.status === status) &&
        (!q || [u.name, u.email, u.department].some((x) => x.toLowerCase().includes(q))),
    )
  }, [items, query, role, status])

  const canEdit = allow("organization", "edit")

  const openForm = (u: OrgUser | null) => {
    setEditing(u)
    form.reset(u ? { name: u.name, email: u.email, role: u.role, department: u.department } : blank)
    setOpen(true)
  }

  const toggleActive = (u: OrgUser) => {
    const next = u.status === "active" ? "inactive" : "active"
    update(u.id, { status: next })
    logAudit("update", "User", `${next === "active" ? "Reactivated" : "Deactivated"} ${u.name}`)
    toast(`${u.name} ${next === "active" ? "reactivated" : "deactivated"}`, { status: "success" })
  }

  const changeRole = (u: OrgUser, next: string) => {
    update(u.id, { role: next as UserRole })
    logAudit("update", "User", `Changed role of ${u.name} from ${u.role} to ${next}`)
    toast(`${u.name} is now ${next}`, { status: "success" })
  }

  const columns = useMemo<ListColumn<OrgUser>[]>(
    () => [
      {
        id: "name",
        header: "User",
        sortValue: (r) => r.name,
        render: (r) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar size="md" color="neutral" initials={r.avatarInitials} aria-hidden />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-body-medium text-text-primary">{r.name}</span>
              <span className="truncate text-caption-1-medium text-text-tertiary">{r.email}</span>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        sortValue: (r) => r.role,
        render: (r) =>
          canEdit && r.role !== UserRole.Owner ? (
            <FilterSelect
              label={`Role for ${r.name}`}
              value={r.role}
              onChange={(v) => changeRole(r, v)}
              options={ROLE_LIST.filter((x) => x !== UserRole.Owner).map((x) => ({ value: x, label: x }))}
              className="w-40"
            />
          ) : (
            <RoleBadge role={r.role} />
          ),
      },
      { id: "dept", header: "Department", sortValue: (r) => r.department, render: (r) => r.department },
      {
        id: "status",
        header: "Status",
        sortValue: (r) => r.status,
        render: (r) => (
          <Chip variant="caption" color={r.status === "active" ? "lime" : "neutral"}>
            {r.status === "active" ? "Active" : "Inactive"}
          </Chip>
        ),
      },
      { id: "last", header: "Last active", sortValue: (r) => r.lastActive, render: (r) => fmtDate(r.lastActive) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canEdit, fmtDate],
  )

  return (
    <Panel
      title="Users"
      description="Invite teammates, change roles and deactivate access."
      actions={
        allow("organization", "create") && (
          <Button size="small" leadingIcon={RiAddLine} onClick={() => openForm(null)}>
            Invite user
          </Button>
        )
      }
    >
      <Toolbar>
        <SearchField
          aria-label="Search users"
          placeholder="Search name, email or department"
          value={query}
          onChange={setQuery}
          className="sm:w-72"
        />
        <FilterSelect
          label="Filter by role"
          value={role}
          onChange={setRole}
          options={[{ value: "all", label: "All roles" }, ...ROLE_LIST.map((r) => ({ value: r, label: r }))]}
        />
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "Any status" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </Toolbar>
      <ListTable
        label="Users"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        isLoading={loading}
        emptyTitle={items.length ? "No users match your filters" : "No users yet"}
        emptyDescription="Invite a teammate to give them access."
        actions={(r) => (
          <RowActions
            name={r.name}
            actions={[
              editAction(() => openForm(r), !canEdit),
              {
                label: r.status === "active" ? "Deactivate" : "Reactivate",
                icon: r.status === "active" ? RiUserForbidLine : RiUserFollowLine,
                onSelect: () => toggleActive(r),
                hidden: !canEdit || r.role === UserRole.Owner,
              },
              deleteAction(() => setDeleting(r), !allow("organization", "delete") || r.role === UserRole.Owner),
            ]}
          />
        )}
      />
      <FormDialog
        isOpen={open}
        onOpenChange={setOpen}
        title={editing ? "Edit user" : "Invite user"}
        description={editing ? undefined : "They will get an email invitation with the chosen role."}
        submitLabel={editing ? "Save" : "Send invite"}
        form={form}
        onValid={(v) => {
          const data = { ...v, role: v.role as UserRole, avatarInitials: initials(v.name) }
          if (editing) {
            update(editing.id, data)
            logAudit("update", "User", `Edited ${v.name}`)
            notifySaved("User")
          } else {
            add({ ...data, status: "active", lastActive: new Date().toISOString().slice(0, 10) })
            logAudit("create", "User", `Invited ${v.name} as ${v.role}`)
            toast(`Invitation sent to ${v.email}`, { status: "success" })
          }
        }}
      >
        <FormInput control={form.control} name="name" label="Full name" />
        <FormInput control={form.control} name="email" label="Email" type="email" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            control={form.control}
            name="role"
            label="Role"
            options={ROLE_LIST.filter((r) => r !== UserRole.Owner || editing?.role === UserRole.Owner).map((r) => ({ value: r, label: r }))}
          />
          <FormInput control={form.control} name="department" label="Department" />
        </div>
      </FormDialog>
      <ConfirmDelete
        isOpen={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        subject={`user ${deleting?.name ?? ""}`}
        onConfirm={() => {
          if (deleting) {
            removeWithUndo(useOrgUsers, deleting.id, "User")
            logAudit("delete", "User", `Removed ${deleting.name}`)
          }
        }}
      />
    </Panel>
  )
}
