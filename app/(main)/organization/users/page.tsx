"use client"

import { PageHeader } from "@/features/shared/page-header"
import { UserList } from "@/features/organization/user-list"
import { orgUsersData } from "@/constants/organization"

export default function UsersPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Users" description="User management and role-based access control" />
      <UserList users={orgUsersData} />
    </div>
  )
}
