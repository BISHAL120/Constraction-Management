export interface DashboardStats {
  totalSites: number
  activeProjects: number
  totalWorkers: number
  monthlyRevenue: number
  revenueTrend: number
  sitesTrend: number
  projectsTrend: number
  workersTrend: number
}

export interface ChartDataPoint {
  month: string
  revenue: number
  expenses: number
  profit: number
}

export interface ProjectProgress {
  name: string
  progress: number
  site: string
}

export interface ActivityItem {
  id: string
  type: "site" | "project" | "worker" | "payment" | "task"
  message: string
  timestamp: Date
  user: string
}

export interface UpcomingTask {
  id: string
  title: string
  project: string
  dueDate: Date
  priority: "low" | "medium" | "high" | "urgent"
  assignedTo: string
}
