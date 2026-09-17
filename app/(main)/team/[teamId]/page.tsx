"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { TeamDetail } from "@/features/team/team-detail"
import { teamsData } from "@/constants/team"
import { projectsData } from "@/constants/projects"
import { workersData } from "@/constants/workers"
import { Users } from "lucide-react"

export default function TeamDetailPage() {
  const params = useParams()
  const team = teamsData.find((t) => t.id === params.teamId)

  if (!team) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Team Not Found" />
        <EmptyState icon={Users} title="Team not found" description="No team matches the given ID." />
      </div>
    )
  }

  const currentProject = projectsData.find((p) => p.id === team.projectId) ?? null
  const completedProjects = projectsData.filter((p) => team.completedProjectIds.includes(p.id))
  const upcomingProjects = projectsData.filter((p) => team.upcomingProjectIds.includes(p.id))
  const leadWorker = team.leadId ? workersData.find((w) => w.id === team.leadId) ?? null : null

  const memberWorkers = new Map(
    workersData.filter((w) => team.members.some((m) => m.workerId === w.id))
      .map((w) => [w.id, w])
  )

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title={team.name} description={`${team.workType} · ${team.siteName}`} />
      <TeamDetail
        team={team}
        currentProject={currentProject}
        completedProjects={completedProjects}
        upcomingProjects={upcomingProjects}
        leadWorker={leadWorker}
        memberWorkers={memberWorkers}
      />
    </div>
  )
}
