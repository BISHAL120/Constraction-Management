"use client"

import { PageHeader } from "@/features/shared/page-header"
import { OverviewStats } from "@/features/dashboard/overview-stats"
import { ChartsSection } from "@/features/dashboard/charts-section"
import { RecentActivity } from "@/features/dashboard/recent-activity"
import { UpcomingTasks } from "@/features/dashboard/upcoming-tasks"
import { QuickActions } from "@/features/dashboard/quick-actions"
import {
  dashboardStats,
  revenueChartData,
  projectProgressData,
  recentActivities,
  upcomingTasks,
} from "@/constants/dashboard"

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Dashboard" description="Overview of your real estate operations" />
      <OverviewStats stats={dashboardStats} />
      <ChartsSection revenueData={revenueChartData} projectData={projectProgressData} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity activities={recentActivities} />
        </div>
        <div className="space-y-6">
          <UpcomingTasks tasks={upcomingTasks} />
          <QuickActions />
        </div>
      </div>
    </div>
  )
}
