"use client"

import { PageHeader } from "@/features/shared/page-header"
import { SettingsForm } from "@/features/organization/settings-form"

export default function SettingsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Settings" description="Application preferences and configuration" />
      <SettingsForm />
    </div>
  )
}
