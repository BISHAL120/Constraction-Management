"use client"

import Link from "next/link"
import { Users, Briefcase, Star, Clock, Wrench, MapPin, DollarSign, CalendarDays, Target, User, Phone, Mail } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { StatCard } from "@/features/shared/stat-card"
import { StatusBadge } from "@/features/shared/status-badge"
import { WorkTypeBadge } from "@/features/projects/work-type-badge"
import type { Team, TeamActivityLog } from "@/types/team"
import type { Project } from "@/types/projects"
import type { Worker } from "@/types/workers"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  idle: "neutral",
  completed: "info",
}

const logStyle: Record<TeamActivityLog["type"], string> = {
  progress: "bg-emerald-100 text-emerald-600",
  issue: "bg-red-100 text-red-600",
  milestone: "bg-blue-100 text-blue-600",
  change: "bg-amber-100 text-amber-600",
  training: "bg-purple-100 text-purple-600",
}

interface TeamDetailProps {
  team: Team
  currentProject: Project | null
  completedProjects: Project[]
  upcomingProjects: Project[]
  leadWorker: Worker | null
  memberWorkers: Map<string, Worker>
}

export function TeamDetail({ team, currentProject, completedProjects, upcomingProjects, leadWorker, memberWorkers }: TeamDetailProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{team.name}</h1>
            <WorkTypeBadge workType={team.workType} />
            <StatusBadge label={team.status} variant={statusVariant[team.status]} />
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            <span>Formed {team.formationDate} · {team.siteName}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Members" value={team.memberCount} icon={Users} />
        <StatCard title="Projects Completed" value={team.completedProjects} icon={Briefcase} />
        <StatCard title="Avg Performance" value={`${team.avgPerformance}/5`} icon={Star} />
        <StatCard title="Avg Tenure" value={`${team.avgTenure} years`} icon={Clock} />
      </div>

      {/* Team Lead */}
      <div className="rounded-xl border p-4">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
          <User className="size-4" />
          Team Lead
        </h3>
        <Link
          href={leadWorker ? `/workers/${leadWorker.id}` : "#"}
          className="flex items-center gap-4 rounded-lg transition-colors hover:bg-accent/50 p-2 -mx-2"
        >
          <Avatar className="size-14">
            <AvatarFallback className="bg-primary/10 text-primary">{team.members[0]?.avatarInitials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-base font-medium">{team.leadName}</p>
            <p className="text-sm text-muted-foreground">Team Lead · {team.members[0]?.skills?.slice(0, 2).join(", ") || team.workType}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {leadWorker && (
                <>
                  <span className="flex items-center gap-1"><Phone className="size-3" />{leadWorker.phone}</span>
                  <span className="flex items-center gap-1"><Mail className="size-3" />{leadWorker.email}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="size-4 fill-amber-500 text-amber-500" />
            <span className="text-sm font-medium">{team.members[0]?.performance ?? team.avgPerformance}</span>
          </div>
        </Link>
      </div>

      {/* Specialty & Skills */}
      <div className="rounded-xl border p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Wrench className="size-4" />
          Specialty & Capabilities
        </h3>
        <p className="mb-3 text-sm text-muted-foreground">{team.specialty}</p>
        <div className="flex flex-wrap gap-2">
          {team.skills.map((skill) => (
            <span key={skill} className="rounded-full bg-muted px-3 py-1 text-xs">
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Current Project */}
      {currentProject && (
        <div className="rounded-xl border p-4">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <Target className="size-4" />
            Current Project
          </h3>
          <Link
            href={`/projects/${currentProject.id}`}
            className="block space-y-3 rounded-lg border p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{currentProject.name}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <MapPin className="size-3" />
                  <span>{currentProject.siteName}</span>
                </div>
              </div>
              <WorkTypeBadge workType={currentProject.workType} />
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{currentProject.description}</p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{currentProject.progress}%</span>
              </div>
              <Progress value={currentProject.progress} className="h-2" />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><DollarSign className="size-3" />S${(currentProject.budget / 1000).toFixed(0)}k</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" />{currentProject.startDate} → {currentProject.expectedEndDate}</span>
            </div>
          </Link>
        </div>
      )}

      {/* Team Members */}
      <div className="space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Users className="size-4" />
          All Members ({team.memberCount})
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {team.members.map((member) => {
            const worker = member.workerId ? memberWorkers.get(member.workerId) : null
            return (
              <Link
                key={member.id}
                href={member.workerId ? `/workers/${member.workerId}` : "#"}
                className="flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-accent/50"
              >
                <Avatar className="size-10">
                  <AvatarFallback>{member.avatarInitials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                  {member.skills && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {member.skills.slice(0, 2).join(", ")}
                    </p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  {member.performance && (
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="size-3 fill-amber-500 text-amber-500" />
                      <span>{member.performance}</span>
                    </div>
                  )}
                  {member.joinDate && (
                    <p className="text-[10px] text-muted-foreground mt-1">Joined {member.joinDate}</p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Completed Projects */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium">Completed Projects ({completedProjects.length})</h3>
        {completedProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {completedProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="rounded-xl border p-3 transition-colors hover:bg-accent/50"
              >
                <p className="text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">{project.siteName}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><CalendarDays className="size-3" />{project.startDate}</span>
                  <span className="flex items-center gap-1"><DollarSign className="size-3" />S${(project.budget / 1000).toFixed(0)}k</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-muted-foreground">No completed projects yet.</p>
        )}
      </div>

      {/* Upcoming Assignments */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium">Upcoming Assignments ({upcomingProjects.length})</h3>
        {upcomingProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="rounded-xl border p-3 transition-colors hover:bg-accent/50"
              >
                <p className="text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">{project.siteName}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><CalendarDays className="size-3" />Starts {project.startDate}</span>
                  <span className="flex items-center gap-1"><DollarSign className="size-3" />S${(project.budget / 1000).toFixed(0)}k</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-muted-foreground">No upcoming assignments.</p>
        )}
      </div>

      {/* Activity Logs */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium">Activity Logs</h3>
        <div className="space-y-2">
          {team.activityLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 rounded-xl border p-3">
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${logStyle[log.type]}`}>
                <span className="text-[10px] font-bold uppercase">{log.type[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{log.title}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{log.date}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{log.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">by {log.user}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
