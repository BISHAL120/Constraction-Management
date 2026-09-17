"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { History, Save, User, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ProjectTask, TaskEditEntry } from "@/types/projects"

interface EditTaskDialogProps {
  task: ProjectTask | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (taskId: string, updates: { title: string; description: string }, historyEntry: TaskEditEntry) => void
}

export function EditTaskDialog({ task, open, onOpenChange, onSave }: EditTaskDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  useEffect(() => {
    if (task && open) {
      setTitle(task.title)
      setDescription(task.description)
    }
  }, [task, open])

  const handleSave = () => {
    if (!task || !title.trim()) return

    const historyEntry: TaskEditEntry = {
      version: (task.editHistory?.length ?? 0) + 1,
      title: task.title,
      description: task.description,
      editedBy: "Current User",
      editedAt: new Date().toISOString().split("T")[0],
    }

    onSave(task.id, { title, description }, historyEntry)
    onOpenChange(false)
  }

  const history = task?.editHistory ?? []
  const sortedHistory = [...history].sort((a, b) => b.version - a.version)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="edit" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="edit">
              <Save className="size-4" />
              Edit
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="size-4" />
              History ({history.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Task Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!title.trim()}>Save Changes</Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="history" className="pt-4">
            {sortedHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No edit history available.</p>
            ) : (
              <div className="space-y-3">
                {sortedHistory.map((entry, index) => (
                  <div key={entry.version}>
                    {index > 0 && <Separator className="my-3" />}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                          v{entry.version}
                        </span>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="size-3" />
                            {entry.editedBy}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" />
                            {entry.editedAt}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium">{entry.title}</p>
                      {entry.description && (
                        <p className="text-xs text-muted-foreground">{entry.description}</p>
                      )}
                    </div>
                  </div>
                ))}
                {/* Show current version */}
                <Separator className="my-3" />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      v{(history.length + 1)} (current)
                    </span>
                    <span className="text-xs text-muted-foreground">Not saved yet</span>
                  </div>
                  <p className="text-sm font-medium">{title}</p>
                  {description && (
                    <p className="text-xs text-muted-foreground">{description}</p>
                  )}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
