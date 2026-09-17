"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useState, useEffect } from "react"
import { ProjectStatus } from "@/types"
import type { Project } from "@/types/projects"

interface QuickEditDialogProps {
  project: Project
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (projectId: string, updates: Partial<Project>) => void
}

export function QuickEditDialog({ project, open, onOpenChange, onSave }: QuickEditDialogProps) {
  const [name, setName] = useState(project.name)
  const [status, setStatus] = useState(project.status)
  const [progress, setProgress] = useState(project.progress)

  useEffect(() => {
    if (open) {
      setName(project.name)
      setStatus(project.status)
      setProgress(project.progress)
    }
  }, [open, project])

  const handleSave = () => {
    onSave(project.id, { name, status, progress })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quick Edit — {project.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Project Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(val) => val && setStatus(val as ProjectStatus)}>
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
            <Label>Progress — {progress}%</Label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
