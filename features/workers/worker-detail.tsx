"use client"

import { Phone, Mail, MapPin, Wrench, Star, DollarSign, CalendarDays, Award, FileText, Briefcase, CheckCircle, Clock, XCircle } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusBadge } from "@/features/shared/status-badge"
import { StatCard } from "@/features/shared/stat-card"
import { Progress } from "@/components/ui/progress"
import { WorkerAttendance } from "./worker-attendance"
import { WorkerPayroll } from "./worker-payroll"
import { cn } from "@/lib/utils"
import type { Worker } from "@/types/workers"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  available: "success",
  assigned: "info",
  "on-leave": "warning",
  inactive: "neutral",
}

const docStatusIcons = {
  verified: CheckCircle,
  pending: Clock,
  expired: XCircle,
}

const docStatusColors = {
  verified: "text-emerald-500",
  pending: "text-amber-500",
  expired: "text-red-500",
}

const certStatusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  active: "success",
  expired: "danger",
  pending: "warning",
}

interface WorkerDetailProps {
  worker: Worker
}

export function WorkerDetail({ worker }: WorkerDetailProps) {
  return (
    <div className="space-y-8">
      {/* Header with Avatar */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-6">
        <Avatar className="size-20">
          <AvatarFallback className="text-2xl bg-primary/10 text-primary">
            {worker.avatarInitials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-2xl font-semibold">{worker.name}</h1>
            <StatusBadge label={worker.status} variant={statusVariant[worker.status]} />
          </div>
          <p className="text-sm text-muted-foreground">{worker.role}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Phone className="size-3" />{worker.phone}</span>
            <span className="flex items-center gap-1"><Mail className="size-3" />{worker.email}</span>
            <span className="flex items-center gap-1"><CalendarDays className="size-3" />Joined {worker.joinDate}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Daily Wage" value={`S$${worker.dailyWage}`} icon={DollarSign} />
        <StatCard title="Rating" value={`${worker.rating}/5`} icon={Star} />
        <StatCard title="Experience" value={`${worker.experience} years`} icon={CalendarDays} />
        <StatCard title="Team" value={worker.teamName} icon={Briefcase} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Skills */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Wrench className="size-4" />
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {worker.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-muted px-3 py-1 text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Current Assignment */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <MapPin className="size-4" />
              Current Assignment
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Site:</span>
                <span className="font-medium">{worker.currentSite}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Project:</span>
                <span className="font-medium">{worker.currentProject}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Team:</span>
                <span className="font-medium">{worker.teamName}</span>
              </div>
            </div>
          </div>

          {/* Work History */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Briefcase className="size-4" />
              Work History
            </h3>
            <div className="space-y-3">
              {worker.workHistory.map((h, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">{h.projectName}</p>
                      <p className="text-xs text-muted-foreground">{h.siteName}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="size-3 fill-amber-500 text-amber-500" />
                      <span>{h.performance}</span>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{h.role}</span>
                    <span>·</span>
                    <span>{h.startDate} → {h.endDate}</span>
                  </div>
                </div>
              ))}
              {worker.workHistory.length === 0 && (
                <p className="text-sm text-muted-foreground">No previous work history.</p>
              )}
            </div>
          </div>

          {/* Attendance */}
          <WorkerAttendance attendance={worker.attendance} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Certifications */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Award className="size-4" />
              Certifications
            </h3>
            <div className="space-y-3">
              {worker.certifications.map((cert, i) => (
                <div key={i} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{cert.name}</p>
                      <p className="text-xs text-muted-foreground">Issued by {cert.issuer}</p>
                    </div>
                    <StatusBadge label={cert.status} variant={certStatusVariant[cert.status]} />
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>Issued: {cert.issueDate}</span>
                    {cert.expiryDate && (
                      <>
                        <span>·</span>
                        <span>Expires: {cert.expiryDate}</span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Documents */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4" />
              Documents
            </h3>
            <div className="space-y-2">
              {worker.documents.map((doc) => {
                const Icon = docStatusIcons[doc.status]
                return (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{doc.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{doc.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{doc.uploadedDate}</span>
                      <Icon className={cn("size-4", docStatusColors[doc.status])} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
