import { Priority, TaskStatus } from "@/types"
import type { Tone } from "@/features/ops-kit/ui"

export const STATUSES = [TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.InReview, TaskStatus.Done]
export const PRIORITIES = [Priority.Low, Priority.Medium, Priority.High, Priority.Urgent]
export const priorityTone: Record<string, Tone> = { Low: "neutral", Medium: "info", High: "warning", Urgent: "danger" }
export const statusTone: Record<string, Tone> = { "To Do": "neutral", "In Progress": "info", "In Review": "purple", Done: "success" }
export const severityTone: Record<string, Tone> = { minor: "neutral", major: "warning", critical: "danger" }
export const snagTone: Record<string, Tone> = { open: "danger", "in-progress": "info", resolved: "warning", closed: "success" }
