"use client"

import { PageHeader } from "@/features/shared/page-header"
import { CompanyProfile } from "@/features/organization/company-profile"
import { UserList } from "@/features/organization/user-list"
import { companyData, orgUsersData } from "@/constants/organization"

export default function OrganizationPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Organization" description="Company profile, branding, and office management" />
      <CompanyProfile company={companyData} />
      <UserList users={orgUsersData} />
    </div>
  )
}
