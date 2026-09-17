"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { RoleBadge } from "./role-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { OrgUser } from "@/types/organization"

interface UserListProps {
  users: OrgUser[]
}

export function UserList({ users }: UserListProps) {
  return (
    <DataTable
      columns={[
        { key: "name", label: "User", render: (u: OrgUser) => (
          <div className="flex items-center gap-2">
            <Avatar className="size-7"><AvatarFallback className="text-[10px]">{u.avatarInitials}</AvatarFallback></Avatar>
            <div><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
          </div>
        )},
        { key: "role", label: "Role", render: (u: OrgUser) => <RoleBadge role={u.role} /> },
        { key: "department", label: "Department" },
        { key: "lastActive", label: "Last Active" },
        { key: "status", label: "Status", render: (u: OrgUser) => (
          <StatusBadge label={u.status} variant={u.status === "active" ? "success" : "neutral"} />
        )},
      ]}
      data={users}
      keyExtractor={(u) => u.id}
    />
  )
}
