"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/features/shared/empty-state"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Worker } from "@/types/workers"
import { Trash2, UserPlus, Users } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface WorkerAssignmentProps {
  assignedWorkers: Worker[]
  availableWorkers: Worker[]
  onAddWorker: (workerId: string) => void
  onRemoveWorker: (workerId: string) => void
}

export function WorkerAssignment({
  assignedWorkers,
  availableWorkers,
  onAddWorker,
  onRemoveWorker,
}: WorkerAssignmentProps) {
  const [pendingRemove, setPendingRemove] = useState<Worker | null>(null)

  const roleVariant: Record<
    string,
    "default" | "success" | "warning" | "danger" | "info" | "neutral"
  > = {
    Mason: "default",
    Electrician: "warning",
    Plumber: "info",
    Painter: "neutral",
    Carpenter: "default",
    Laborer: "neutral",
    Supervisor: "success",
    Engineer: "info",
    Architect: "success",
    "Project Manager": "danger",
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Users className="size-4" />
          Team Members ({assignedWorkers.length})
        </h3>
        {availableWorkers.length > 0 && (
          <Select
            onValueChange={(val) => {
              if (val !== null) {
                onAddWorker(val as string)
                ;(document.activeElement as HTMLElement)?.blur()
              }
            }}
          >
            <SelectTrigger className="w-fit gap-1 text-xs">
              <UserPlus className="size-3" />
              <SelectValue placeholder="Add Worker" />
            </SelectTrigger>
            <SelectContent>
              {availableWorkers.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name} — {w.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {assignedWorkers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No workers assigned"
          description="Add workers to this project from the team directory."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assignedWorkers.map((worker) => (
            <div key={worker.id} className="relative">
              <Link
                href={`/workers/${worker.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className="flex items-center gap-2"
                  aria-label={`View ${worker.name} details`}
                >
                  <Avatar className="size-10">
                    <AvatarFallback>{worker.avatarInitials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                      {worker.name}
                    </p>
                    <StatusBadge
                      label={worker.role}
                      variant={roleVariant[worker.role] ?? "neutral"}
                    />
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="icon-sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    e.preventDefault()
                    setPendingRemove(worker)
                  }}
                  className="z-10 shrink-0 bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                >
                  <Trash2 className="size-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={!!pendingRemove}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Worker</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong>{pendingRemove?.name}</strong> from this project?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="bg-rose-600 text-white hover:bg-rose-700 transition-colors"
              onClick={() => {
                if (pendingRemove) onRemoveWorker(pendingRemove.id)
                setPendingRemove(null)
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
