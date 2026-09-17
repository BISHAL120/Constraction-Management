"use client"

import { TaskStatus } from "@/types"
import { TaskCard } from "./task-card"
import type { Task } from "@/types/tasks"

const columns = [
  { key: TaskStatus.Todo, label: "To Do" },
  { key: TaskStatus.InProgress, label: "In Progress" },
  { key: TaskStatus.InReview, label: "In Review" },
  { key: TaskStatus.Done, label: "Done" },
]

interface TaskBoardProps {
  tasks: Task[]
}

export function TaskBoard({ tasks }: TaskBoardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
      {columns.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.key)
        return (
          <div key={col.key} className="rounded-xl border p-3">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium">{col.label}</h3>
              <span className="text-xs text-muted-foreground">{columnTasks.length}</span>
            </div>
            <div className="space-y-2">
              {columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
              {columnTasks.length === 0 && (
                <p className="py-8 text-center text-xs text-muted-foreground">No tasks</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
