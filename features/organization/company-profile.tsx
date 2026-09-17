"use client"

import { MapPin, Phone, Mail, Globe, Building2, Users, CalendarDays } from "lucide-react"
import type { Company } from "@/types/organization"

interface CompanyProfileProps {
  company: Company
}

export function CompanyProfile({ company }: CompanyProfileProps) {
  return (
    <div className="rounded-xl border p-6">
      <div className="flex items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
          {company.logo}
        </div>
        <div>
          <h2 className="font-heading text-xl font-semibold">{company.name}</h2>
          <p className="text-sm text-muted-foreground">Tax ID: {company.uen}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="mt-0.5 size-4 text-muted-foreground" />
          <span className="text-muted-foreground">{company.address}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="size-4 text-muted-foreground" />
          <span>{company.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Mail className="size-4 text-muted-foreground" />
          <span>{company.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Globe className="size-4 text-muted-foreground" />
          <span>{company.website}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <CalendarDays className="size-4 text-muted-foreground" />
          <span>Est. {company.establishedYear}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="size-4 text-muted-foreground" />
          <span>{company.employeeCount} employees</span>
        </div>
      </div>
    </div>
  )
}
