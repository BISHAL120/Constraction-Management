"use client"

import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ClientCard } from "@/features/clients/client-card"
import { StatCard } from "@/features/shared/stat-card"
import { ProjectStatus } from "@/types"
import type { Client } from "@/types/clients"
import type { Project, ProjectTask } from "@/types/projects"
import type { Worker } from "@/types/workers"
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  DollarSign,
  MapPin,
  Target,
  User,
} from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ProjectMap } from "@/features/shared/project-map"
import { ProjectTaskCard } from "./project-task-card"
import { ProjectTimeline } from "./project-timeline"
import { WorkTypeBadge } from "./work-type-badge"
import { WorkerAssignment } from "./worker-assignment"
import { ActivityLogList } from "./activity-log-list"
import { useState } from "react"

interface ProjectDetailProps {
  project: Project
  workers: Worker[]
  client: Client | null
  tasks?: ProjectTask[]
  allWorkers?: Worker[]
  onStatusChange?: (projectId: string, newStatus: ProjectStatus) => void
  onAddWorker?: (projectId: string, workerId: string) => void
  onRemoveWorker?: (projectId: string, workerId: string) => void
}

export function ProjectDetail({
  project,
  workers,
  client,
  tasks = [],
  allWorkers = [],
  onStatusChange,
  onAddWorker,
  onRemoveWorker,
}: ProjectDetailProps) {
  const budgetUtilization = Math.round((project.spent / project.budget) * 100)
  const filteredTasks = tasks.filter((t) => t.projectId === project.id)
  const [projectStatus, setProjectStatus] = useState(project.status)

  const handleStatusChange = (val: ProjectStatus) => {
    setProjectStatus(val)
    console.log("Project Status :", val)
  }

  return (
    <div className="space-y-8">
      {/* Back Button */}

      {/* Header */}
      <div className="flex flex-col gap-4">
        {/* Title row with badge and status */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <div>
              <Link
                href="/projects"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "gap-1 rounded-md border border-foreground/20 text-muted-foreground hover:text-foreground"
                )}
              >
                <ArrowLeft className="size-4" />
              </Link>
            </div>
            <h1 className="font-heading text-2xl leading-tight font-semibold">
              {project.name}
            </h1>
            <WorkTypeBadge workType={project.workType} />
          </div>

          <Select
            value={projectStatus}
            onValueChange={(val) => {
              handleStatusChange(val as ProjectStatus)
            }}
          >
            <SelectTrigger  className="w-full gap-1 sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent  >
              {Object.values(ProjectStatus).map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Location row */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Building2 className="size-4 shrink-0" />
            {project.siteName}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" />
            {project.location}
          </span>
        </div>

        {/* Description */}
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
      </div>

      {/* Map */}
      <ProjectMap
        lat={project.lat}
        lng={project.lng}
        locationName={project.location}
        className="h-56 sm:h-64"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Budget"
          value={`S$${(project.budget / 1000).toFixed(0)}k`}
          icon={DollarSign}
        />
        <StatCard
          title="Spent to Date"
          value={`S$${(project.spent / 1000).toFixed(0)}k`}
          icon={DollarSign}
        />
        <StatCard
          title="Start Date"
          value={project.startDate}
          icon={CalendarDays}
        />
        <StatCard
          title="Team Size"
          value={`${workers.length} workers`}
          icon={User}
        />
      </div>

      {/* Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border p-4">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <Clock className="size-4" />
            Project Progress
          </h3>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{project.progress}% complete</span>
            <span>Est. completion: {project.expectedEndDate}</span>
          </div>
          <Progress value={project.progress} className="h-3" />
        </div>

        <div className="space-y-3 rounded-xl border p-4">
          <h3 className="flex items-center gap-2 text-sm font-medium">
            <DollarSign className="size-4" />
            Budget Utilisation
          </h3>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              S${project.spent.toLocaleString()} / S$
              {project.budget.toLocaleString()}
            </span>
            <span>{budgetUtilization}% utilised</span>
          </div>
          <Progress value={budgetUtilization} className="h-3" />
        </div>
      </div>

      {/* Client Info */}
      {client && (
        <div className="rounded-xl border p-4">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
            <User className="size-4" />
            Client
          </h3>
          <ClientCard client={client} />
        </div>
      )}

      {/* Client Expectations */}
      <div className="rounded-xl border p-4">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Target className="size-4" />
          Client Expectations & Requirements
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {project.clientExpectations}
        </p>
      </div>

      {/* Team Members with Add/Remove */}
      {onAddWorker && onRemoveWorker && (
        <WorkerAssignment
          assignedWorkers={workers}
          availableWorkers={allWorkers}
          onAddWorker={(workerId) => onAddWorker(project.id, workerId)}
          onRemoveWorker={(workerId) => onRemoveWorker(project.id, workerId)}
        />
      )}

      {/* Task List */}
      {filteredTasks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              Project Tasks ({filteredTasks.length})
            </h3>
            <Link
              href={`/projects/${project.id}/tasks`}
              className="text-xs text-primary hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filteredTasks.slice(0, 6).map((task) => (
              <ProjectTaskCard key={task.id} task={task} compact />
            ))}
          </div>
        </div>
      )}

      {/* Activity Logs */}
      {project.activityLogs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              Activity Logs ({project.activityLogs.length})
            </h3>
            <Link
              href={`/projects/${project.id}/activity`}
              className="text-xs text-primary hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <ActivityLogList logs={project.activityLogs} limit={3} />
        </div>
      )}

      {/* Milestones / Timeline */}
      <ProjectTimeline milestones={project.milestones} />
    </div>
  )
}
