"use client"

import { PageHeader } from "@/features/shared/page-header"
import { TaskBoard } from "@/features/tasks/task-board"
import { tasksData } from "@/constants/tasks"

export default function TasksPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Tasks" description="Daily tasks, project tracking, and team coordination" />
      <TaskBoard tasks={tasksData} />
    </div>
  )
}
