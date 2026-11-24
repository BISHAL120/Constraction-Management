"use client"

import { usePathname, useRouter } from "next/navigation"
import { Tab, TabList, Tabs } from "@/components/base/tabs/tabs"

const TABS = [
  { id: "/organization", label: "Company" },
  { id: "/organization/users", label: "Users" },
  { id: "/organization/roles", label: "Roles" },
  { id: "/organization/approvals", label: "Approvals" },
  { id: "/organization/audit", label: "Audit log" },
  { id: "/organization/settings", label: "Settings" },
  { id: "/organization/integrations", label: "Integrations" },
]

/** Section navigation for the organization area; scrolls sideways on narrow screens. */
export function OrgNav() {
  const pathname = usePathname()
  const router = useRouter()
  const selected = TABS.filter((t) => pathname === t.id || (t.id !== "/organization" && pathname.startsWith(t.id)))[0]?.id ?? "/organization"
  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <Tabs selectedKey={selected} onSelectionChange={(k) => router.push(String(k))} className="min-w-max">
        <TabList aria-label="Organization sections">
          {TABS.map((t) => (
            <Tab key={t.id} id={t.id}>
              {t.label}
            </Tab>
          ))}
        </TabList>
      </Tabs>
    </div>
  )
}
