import { ProjectStatus } from "@/types"
import type { Allocation } from "@/types/core-ext"
import type { Project } from "@/types/projects"

export interface WorkerAllocation {
  projectId: string
  projectName: string
  percent: number
  explicit: boolean
}

/**
 * Where a worker's time goes. Explicit percentages come from the allocation
 * slice; the rest of the 100% is split evenly across projects without one.
 */
export function workerAllocations(workerId: string, projects: Project[], allocations: Allocation[]): WorkerAllocation[] {
  const own = projects.filter(
    (p) =>
      p.workerIds.includes(workerId) && p.status !== ProjectStatus.Completed && p.status !== ProjectStatus.Cancelled,
  )
  const explicit = new Map(allocations.filter((a) => a.workerId === workerId).map((a) => [a.projectId, a.percent]))
  const fixed = own.reduce((s, p) => s + (explicit.get(p.id) ?? 0), 0)
  const implicit = own.filter((p) => !explicit.has(p.id))
  const share = implicit.length ? Math.round(Math.max(0, 100 - fixed) / implicit.length) : 0
  return own.map((p) => ({
    projectId: p.id,
    projectName: p.name,
    percent: explicit.get(p.id) ?? share,
    explicit: explicit.has(p.id),
  }))
}

export const totalAllocation = (rows: WorkerAllocation[]) => rows.reduce((s, r) => s + r.percent, 0)
