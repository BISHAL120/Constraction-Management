"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Priority } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"
import type { ProjectTask } from "@/types/projects"
import type { Worker } from "@/types/workers"

interface AddTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (task: ProjectTask) => void
  projectId: string
  workers: Worker[]
}

export function AddTaskDialog({ open, onOpenChange, onAdd, projectId, workers }: AddTaskDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Priority>(Priority.Medium)
  const [assignedTo, setAssignedTo] = useState("")
  const [assignedToId, setAssignedToId] = useState("")
  const [dueDate, setDueDate] = useState("")

  const handleAdd = () => {
    if (!title.trim()) return

    const newTask: ProjectTask = {
      id: `PT-${String(Date.now()).slice(-3)}`,
      projectId,
      title,
      description,
      status: ProjectTaskStatus.Issued,
      priority,
      assignedTo,
      assignedToId,
      createdDate: new Date().toISOString().split("T")[0],
      dueDate,
    }

    onAdd(newTask)
    reset()
    onOpenChange(false)
  }

  const reset = () => {
    setTitle("")
    setDescription("")
    setPriority(Priority.Medium)
    setAssignedTo("")
    setAssignedToId("")
    setDueDate("")
  }

  const handleWorkerSelect = (workerId: string | null) => {
    if (!workerId || workerId === "unassigned") {
      setAssignedTo("")
      setAssignedToId("")
    } else {
      const worker = workers.find((w) => w.id === workerId)
      if (worker) {
        setAssignedTo(worker.name)
        setAssignedToId(worker.id)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Task Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Pour foundation Block E" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(val) => val && setPriority(val as Priority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(Priority).map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assigned To</Label>
              <Select value={assignedToId} onValueChange={handleWorkerSelect}>
                <SelectTrigger><SelectValue placeholder="Select worker" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {workers.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Due Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { onOpenChange(false); reset() }}>Cancel</Button>
          <Button onClick={handleAdd} disabled={!title.trim()}>Add Task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
