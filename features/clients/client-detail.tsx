"use client"

import Link from "next/link"
import { Building2, Mail, Phone, MapPin, Globe, Briefcase, Star, Clock, Users, FileText, CalendarDays, DollarSign, CheckCircle, Clock as ClockIcon, FileEdit } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import { StatCard } from "@/features/shared/stat-card"
import type { Client, ClientActivityLog } from "@/types/clients"
import type { Project } from "@/types/projects"

const statusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  active: "success",
  inactive: "neutral",
  lead: "info",
}

const logStyle: Record<ClientActivityLog["type"], string> = {
  meeting: "bg-blue-100 text-blue-600",
  call: "bg-emerald-100 text-emerald-600",
  email: "bg-amber-100 text-amber-600",
  "site-visit": "bg-purple-100 text-purple-600",
  milestone: "bg-cyan-100 text-cyan-600",
}

const docStatusIcons: Record<string, typeof CheckCircle> = {
  signed: CheckCircle,
  pending: ClockIcon,
  draft: FileEdit,
}

const docStatusColors: Record<string, string> = {
  signed: "text-emerald-500",
  pending: "text-amber-500",
  draft: "text-muted-foreground",
}

const docStatusVariant: Record<string, "success" | "warning" | "info" | "neutral"> = {
  signed: "success",
  pending: "warning",
  draft: "neutral",
}

interface ClientDetailProps {
  client: Client
  projects: Project[]
}

export function ClientDetail({ client, projects }: ClientDetailProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <span className="text-xl font-bold text-primary">{client.avatarInitials}</span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="font-heading text-2xl font-semibold">{client.name}</h1>
              <StatusBadge label={client.status} variant={statusVariant[client.status]} />
            </div>
            <p className="text-base text-muted-foreground">{client.companyName}</p>
            <p className="text-xs text-muted-foreground">UEN: {client.uen}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Projects" value={client.totalProjects} icon={Briefcase} />
        <StatCard title="Total Spent" value={`S$${(client.totalSpent / 1000000).toFixed(1)}M`} icon={DollarSign} />
        <StatCard title="Relationship Manager" value={client.relationshipManager} icon={Users} />
        <StatCard title="Client Since" value={String(client.sinceYear)} icon={CalendarDays} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Contact & Company Info */}
        <div className="space-y-6">
          {/* Contact Information */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <Mail className="size-4" />
              Contact Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-muted-foreground" />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-muted-foreground" />
                <span>{client.phone}</span>
              </div>
              <div className="flex gap-2">
                <MapPin className="size-4 mt-0.5 shrink-0 text-muted-foreground" />
                <span>{client.address}</span>
              </div>
              {client.website && (
                <div className="flex items-center gap-2">
                  <Globe className="size-4 shrink-0 text-muted-foreground" />
                  <span>{client.website}</span>
                </div>
              )}
            </div>

            {/* Key Contacts */}
            <div className="mt-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Key Contacts</p>
              {client.contacts.map((contact, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{contact.name}</p>
                    <p className="text-xs text-muted-foreground">{contact.role}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{contact.phone}</p>
                    <p>{contact.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Company Information */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <Building2 className="size-4" />
              Company Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Company Type</span>
                <span className="font-medium">{client.companyType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Industry</span>
                <span className="font-medium">{client.industry}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">UEN</span>
                <span className="font-medium">{client.uen}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Client Since</span>
                <span className="font-medium">{client.sinceYear}</span>
              </div>
            </div>
            {client.notes && (
              <div className="mt-4 rounded-lg bg-muted p-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
                <p className="text-sm">{client.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Project History & Activity */}
        <div className="space-y-6">
          {/* Project History */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <Briefcase className="size-4" />
              Project History ({projects.length})
            </h3>
            <div className="space-y-2">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{project.name}</p>
                    <p className="text-xs text-muted-foreground">{project.siteName}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="text-xs font-medium">S${(project.budget / 1000).toFixed(0)}k</p>
                    <p className="text-[10px] text-muted-foreground">{project.status}</p>
                  </div>
                </Link>
              ))}
              {projects.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">No projects yet.</p>
              )}
            </div>
          </div>

          {/* Documents */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <FileText className="size-4" />
              Documents ({client.documents.length})
            </h3>
            <div className="space-y-2">
              {client.documents.map((doc) => {
                const Icon = docStatusIcons[doc.status]
                return (
                  <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{doc.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{doc.type} · {doc.date}</p>
                      </div>
                    </div>
                    <StatusBadge label={doc.status} variant={docStatusVariant[doc.status]} />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="rounded-xl border p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-medium">
              <Clock className="size-4" />
              Activity Logs
            </h3>
            <div className="space-y-2">
              {client.activityLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 rounded-lg border p-3">
                  <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${logStyle[log.type]}`}>
                    <span className="text-[10px] font-bold uppercase">{log.type === "site-visit" ? "SV" : log.type[0]}</span>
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
      </div>
    </div>
  )
}
