"use client"

import { Progress } from "@/components/ui/progress"
import type { Attendance } from "@/types/workers"

interface WorkerAttendanceProps {
  attendance: Attendance[]
}

export function WorkerAttendance({ attendance }: WorkerAttendanceProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Attendance History</h3>
      <div className="space-y-4">
        {attendance.map((record) => {
          const percentage = Math.round((record.present / record.total) * 100)
          return (
            <div key={record.month} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{record.month}</span>
                <span className="text-xs text-muted-foreground">
                  {record.present}/{record.total} days
                </span>
              </div>
              <Progress value={percentage} className="h-2" />
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span className="text-emerald-600">{record.present} present</span>
                <span className="text-red-600">{record.absent} absent</span>
                <span>{percentage}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
