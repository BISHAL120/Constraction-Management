import type { ReactNode } from "react"
import { PageHeader } from "@/features/shared/page-header"
import { OrgNav } from "@/features/organization/org-nav"
import { PageShell } from "@/features/organization/kit/page-kit"

export default function OrganizationLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell>
      <PageHeader title="Organization" description="Company, people, permissions and preferences" />
      <OrgNav />
      {children}
    </PageShell>
  )
}
