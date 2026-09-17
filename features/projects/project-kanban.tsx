"use client"

import { useState, useMemo, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useDragAndDrop } from "@/hooks/use-drag-and-drop"
import { ProjectTaskCard } from "./project-task-card"
import { AddTaskDialog } from "./add-task-dialog"
import { EditTaskDialog } from "./edit-task-dialog"
import { Plus } from "lucide-react"
import { ProjectTaskStatus } from "@/types/projects"
import type { ProjectTask, TaskEditEntry } from "@/types/projects"
import type { Worker } from "@/types/workers"

const columns = [
  { key: ProjectTaskStatus.Issued, label: "Issued", color: "border-t-muted-foreground/30" },
  { key: ProjectTaskStatus.InProgress, label: "In Progress", color: "border-t-amber-500" },
  { key: ProjectTaskStatus.Completed, label: "Completed", color: "border-t-emerald-500" },
  { key: ProjectTaskStatus.Cancelled, label: "Cancelled", color: "border-t-red-500" },
]

interface ProjectKanbanProps {
  tasks: ProjectTask[]
  projectId: string
  workers: Worker[]
  onTaskStatusChange: (taskId: string, newStatus: ProjectTaskStatus, insertAtIndex?: number) => void
  onAddTask: (task: ProjectTask) => void
  onEditTask?: (taskId: string, updates: { title: string; description: string }, historyEntry: TaskEditEntry) => void
}

export function ProjectKanban({
  tasks,
  projectId,
  workers,
  onTaskStatusChange,
  onAddTask,
  onEditTask,
}: ProjectKanbanProps) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null)
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const { draggedItemId, hoveredColumn, dropIndex, mousePos, handlers } = useDragAndDrop({
    onDrop: (result) => {
      onTaskStatusChange(result.taskId, result.toStatus as ProjectTaskStatus, result.insertAtIndex)
    },
  })

  const tasksByStatus = useMemo(() => {
    const map: Record<string, ProjectTask[]> = {}
    for (const col of columns) {
      map[col.key] = tasks.filter((t) => t.status === col.key)
    }
    return map
  }, [tasks])

  const handleColumnDragOver = useCallback(
    (e: React.DragEvent, colKey: string) => {
      const colEl = columnRefs.current[colKey]
      if (!colEl) return
      const cardEls = Array.from(colEl.querySelectorAll<HTMLElement>("[data-task-id]"))
      handlers.handleDragOver(e, colKey, cardEls)
    },
    [handlers.handleDragOver],
  )

  const draggedTask = useMemo(
    () => tasks.find((t) => t.id === draggedItemId),
    [tasks, draggedItemId],
  )

  const setColumnRef = useCallback((key: string, el: HTMLDivElement | null) => {
    columnRefs.current[key] = el
  }, [])

  const isDragging = !!draggedItemId

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{tasks.length} total tasks</p>
        <Button size="sm" onClick={() => setShowAddDialog(true)}>
          <Plus className="size-4" />
          Add Task
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {columns.map((col) => {
          const columnTasks = tasksByStatus[col.key]
          const isHovered = hoveredColumn === col.key && isDragging

          return (
            <div
              key={col.key}
              ref={(el) => setColumnRef(col.key, el)}
              onDragOver={(e) => {
                e.preventDefault()
                e.dataTransfer.dropEffect = "move"
                handleColumnDragOver(e, col.key)
              }}
              onDragLeave={(e) => {
                const colEl = columnRefs.current[col.key]
                if (colEl && !colEl.contains(e.relatedTarget as Node)) {
                  handlers.handleDragLeave()
                }
              }}
              onDrop={(e) => handlers.handleDrop(e, col.key)}
              onDragEnd={handlers.handleDragEnd}
              className={cn(
                "relative flex min-h-[400px] flex-col gap-0 rounded-xl border border-t-4 bg-muted/30 p-3 transition-colors",
                col.color,
                isHovered && "bg-accent/10 ring-2 ring-accent/20",
              )}
            >
              {/* Column header */}
              <div className="flex items-center justify-between pb-2">
                <h3 className="text-sm font-medium">{col.label}</h3>
                <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {columnTasks.length}
                </span>
              </div>

              {/* Tasks + drop previews in visual order */}
              <div className="relative flex flex-col gap-1">
                {columnTasks.length === 0 && !isHovered && (
                  <p className="py-8 text-center text-xs text-muted-foreground">No tasks</p>
                )}

                {/* Preview at the very top (index 0) */}
                {isHovered && dropIndex === 0 && <CardPreview task={draggedTask} />}

                {columnTasks.map((task, idx) => {
                  const isDraggedItem = draggedItemId === task.id
                  return (
                    <div key={task.id} className="relative">
                      <div
                        data-task-id={task.id}
                        className={cn(
                          "transition-opacity duration-150",
                          isDraggedItem && "opacity-15",
                        )}
                      >
                        <ProjectTaskCard
                          task={task}
                          onDragStart={(e, id) => handlers.handleDragStart(e, id, task.status)}
                          onEdit={onEditTask ? (t) => setEditingTask(t) : undefined}
                        />
                      </div>
                      {/* Preview between this card and the next */}
                      {isHovered && dropIndex === idx + 1 && (
                        <CardPreview task={draggedTask} />
                      )}
                    </div>
                  )
                })}

                {/* Empty column drop zone */}
                {columnTasks.length === 0 && isHovered && (
                  <div className="rounded-xl border-2 border-dashed border-border bg-muted/40 p-4">
                    <p className="text-center text-xs text-muted-foreground">Drop here</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Floating drag preview following cursor */}
      {draggedTask && mousePos && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rotate-2 shadow-2xl"
          style={{ left: mousePos.x + 12, top: mousePos.y + 8 }}
        >
          <div className="w-72">
            <ProjectTaskCard task={draggedTask} />
          </div>
        </div>
      )}

      <AddTaskDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={onAddTask}
        projectId={projectId}
        workers={workers}
      />

      {editingTask && (
        <EditTaskDialog
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => { if (!open) setEditingTask(null) }}
          onSave={(taskId, updates, historyEntry) => {
            onEditTask?.(taskId, updates, historyEntry)
            setEditingTask(null)
          }}
        />
      )}
    </div>
  )
}

/** Full card preview at the exact insertion point — shows the dragged card faded */
function CardPreview({ task }: { task?: ProjectTask }) {
  if (!task) return null
  return (
    <div className="pointer-events-none opacity-50">
      <ProjectTaskCard task={task} />
    </div>
  )
}
