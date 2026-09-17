import type {
  DashboardStats,
  ChartDataPoint,
  ProjectProgress,
  ActivityItem,
  UpcomingTask,
} from "@/types/dashboard"

export const dashboardStats: DashboardStats = {
  totalSites: 10,
  activeProjects: 18,
  totalWorkers: 142,
  monthlyRevenue: 1420000,
  revenueTrend: 10.8,
  sitesTrend: 11.1,
  projectsTrend: 12.5,
  workersTrend: -2.4,
}

export const revenueChartData: ChartDataPoint[] = [
  { month: "Jan", revenue: 980000, expenses: 620000, profit: 360000 },
  { month: "Feb", revenue: 1050000, expenses: 680000, profit: 370000 },
  { month: "Mar", revenue: 1120000, expenses: 710000, profit: 410000 },
  { month: "Apr", revenue: 1200000, expenses: 740000, profit: 460000 },
  { month: "May", revenue: 1180000, expenses: 730000, profit: 450000 },
  { month: "Jun", revenue: 1350000, expenses: 800000, profit: 550000 },
  { month: "Jul", revenue: 1420000, expenses: 850000, profit: 570000 },
]

export const projectProgressData: ProjectProgress[] = [
  { name: "Punggol Northshore BTO", progress: 72, site: "Punggol" },
  { name: "Jurong East Plumbing", progress: 48, site: "Jurong East" },
  { name: "Tampines GreenTerrace Electrical", progress: 88, site: "Tampines" },
  { name: "Bukit Timah Interior", progress: 35, site: "Bukit Timah" },
  { name: "Woodlands South Construction", progress: 55, site: "Woodlands" },
]

export const recentActivities: ActivityItem[] = [
  {
    id: "a1",
    type: "site",
    message: "New site 'Marina View Residences' registered in Tanjong Pagar",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    user: "Admin",
  },
  {
    id: "a2",
    type: "project",
    message: "Plumbing project at Jurong East reached 48% completion",
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    user: "Site Manager",
  },
  {
    id: "a3",
    type: "worker",
    message: "8 new workers assigned to Tampines electrical team",
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
    user: "HR",
  },
  {
    id: "a4",
    type: "payment",
    message: "Invoice #INV-2025-0213 paid — S$320,000 from Punggol Northshore",
    timestamp: new Date(Date.now() - 1000 * 60 * 180),
    user: "Accounts",
  },
  {
    id: "a5",
    type: "task",
    message: "Foundation inspection at Woodlands South marked completed",
    timestamp: new Date(Date.now() - 1000 * 60 * 240),
    user: "Supervisor",
  },
  {
    id: "a6",
    type: "project",
    message: "Interior design phase started at Bukit Timah luxury units",
    timestamp: new Date(Date.now() - 1000 * 60 * 360),
    user: "Project Manager",
  },
]

export const upcomingTasks: UpcomingTask[] = [
  {
    id: "t1",
    title: "Concrete pour inspection",
    project: "Woodlands South Construction",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24),
    priority: "urgent",
    assignedTo: "Tan Wei Ming",
  },
  {
    id: "t2",
    title: "Electrical wiring sign-off",
    project: "Tampines GreenTerrace Electrical",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 48),
    priority: "high",
    assignedTo: "Lim Hui Ling",
  },
  {
    id: "t3",
    title: "Plumbing material delivery",
    project: "Jurong East Plumbing",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 72),
    priority: "medium",
    assignedTo: "Mohamed Ali",
  },
  {
    id: "t4",
    title: "Design review meeting",
    project: "Bukit Timah Interior",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 96),
    priority: "medium",
    assignedTo: "Chen Wei Lin",
  },
  {
    id: "t5",
    title: "BCA safety compliance report",
    project: "All Sites",
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 120),
    priority: "low",
    assignedTo: "Sivakumar Rajan",
  },
]
