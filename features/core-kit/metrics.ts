import type { ChangeOrder } from "@/types/core-ext"
import type { Expense } from "@/types/budget"
import { ProjectStatus } from "@/types"
import type { Project, ProjectTask } from "@/types/projects"
import { ProjectTaskStatus } from "@/types/projects"
import type { Site } from "@/types/sites"

/** Progress from tasks (cancelled excluded); falls back to the recorded value when there are none. */
export function projectProgress(project: Project, tasks: ProjectTask[]) {
  if (project.status === ProjectStatus.Completed) return 100
  const own = tasks.filter((t) => t.projectId === project.id && t.status !== ProjectTaskStatus.Cancelled)
  if (own.length === 0) return project.progress
  const done = own.filter((t) => t.status === ProjectTaskStatus.Completed).length
  return Math.round((done / own.length) * 100)
}

/** Recorded cost, or the sum of logged expenses when that is higher. */
export function projectSpent(project: Project, expenses: Expense[]) {
  const logged = expenses
    .filter((e) => e.projectName === project.name)
    .reduce((s, e) => s + e.amount, 0)
  return Math.max(project.spent, logged)
}

export function approvedChange(projectId: string, cos: ChangeOrder[]) {
  return cos
    .filter((c) => c.projectId === projectId && c.status === "Approved")
    .reduce((s, c) => s + c.priceImpact, 0)
}

export function effectiveBudget(project: Project, cos: ChangeOrder[]) {
  return project.budget + approvedChange(project.id, cos)
}

export function utilisation(spent: number, budget: number) {
  return budget > 0 ? Math.round((spent / budget) * 100) : 0
}

export interface SiteRollup {
  projectCount: number
  workerCount: number
  progress: number
  budget: number
  spent: number
}

export function siteRollup(site: Site, projects: Project[], tasks: ProjectTask[], expenses: Expense[]): SiteRollup {
  const own = projects.filter((p) => p.siteId === site.id)
  if (own.length === 0) {
    return { projectCount: site.projectCount, workerCount: site.workerCount, progress: site.progress, budget: site.budget, spent: site.spent }
  }
  const budget = own.reduce((s, p) => s + p.budget, 0)
  const progress = budget
    ? Math.round(own.reduce((s, p) => s + projectProgress(p, tasks) * p.budget, 0) / budget)
    : site.progress
  const workers = new Set(own.flatMap((p) => p.workerIds))
  return {
    projectCount: own.length,
    workerCount: Math.max(workers.size, 0) || site.workerCount,
    progress,
    budget: Math.max(site.budget, budget),
    spent: Math.max(site.spent, own.reduce((s, p) => s + projectSpent(p, expenses), 0)),
  }
}
