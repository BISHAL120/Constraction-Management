"use client"

import { PageHeader } from "@/features/shared/page-header"
import { TeamList } from "@/features/team/team-list"
import { teamsData } from "@/constants/team"

export default function TeamPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Team" description="Manage project teams and assignments" />
      <TeamList teams={teamsData} />
    </div>
  )
}
