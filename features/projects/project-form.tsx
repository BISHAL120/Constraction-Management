"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { WorkType, ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"

export interface ProjectFormData {
  name: string
  workType: WorkType
  status: ProjectStatus
  siteName: string
  location: string
  budget: number
  spent: number
  description: string
  startDate: string
  expectedEndDate: string
  clientExpectations: string
}

interface ProjectFormProps {
  initialData?: Project
  onSubmit: (data: ProjectFormData) => void
  submitLabel?: string
  isSubmitting?: boolean
}

export function ProjectForm({ initialData, onSubmit, submitLabel = "Save", isSubmitting }: ProjectFormProps) {
  const [form, setForm] = useState<ProjectFormData>({
    name: "",
    workType: WorkType.Construction,
    status: ProjectStatus.NotStarted,
    siteName: "",
    location: "",
    budget: 0,
    spent: 0,
    description: "",
    startDate: "",
    expectedEndDate: "",
    clientExpectations: "",
  })

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        workType: initialData.workType,
        status: initialData.status,
        siteName: initialData.siteName,
        location: initialData.location,
        budget: initialData.budget,
        spent: initialData.spent,
        description: initialData.description,
        startDate: initialData.startDate,
        expectedEndDate: initialData.expectedEndDate,
        clientExpectations: initialData.clientExpectations,
      })
    }
  }, [initialData])

  const update = <K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Project Name *</Label>
          <Input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="workType">Work Type *</Label>
          <Select value={form.workType} onValueChange={(val) => update("workType", val as WorkType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(WorkType).map((w) => (
                <SelectItem key={w} value={w}>{w}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <Select value={form.status} onValueChange={(val) => val && update("status", val as ProjectStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(ProjectStatus).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="siteName">Site Name *</Label>
          <Input id="siteName" value={form.siteName} onChange={(e) => update("siteName", e.target.value)} required />
        </div>

        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" value={form.location} onChange={(e) => update("location", e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="budget">Budget (S$)</Label>
          <Input id="budget" type="number" min={0} value={form.budget} onChange={(e) => update("budget", Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="spent">Spent (S$)</Label>
          <Input id="spent" type="number" min={0} value={form.spent} onChange={(e) => update("spent", Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date</Label>
          <Input id="startDate" type="date" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">Expected End Date</Label>
          <Input id="endDate" type="date" value={form.expectedEndDate} onChange={(e) => update("expectedEndDate", e.target.value)} />
        </div>

        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} />
        </div>

        <div className="space-y-2 lg:col-span-2">
          <Label htmlFor="expectations">Client Expectations & Requirements</Label>
          <Textarea id="expectations" rows={3} value={form.clientExpectations} onChange={(e) => update("clientExpectations", e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  )
}
