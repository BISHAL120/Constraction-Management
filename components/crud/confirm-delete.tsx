"use client"

import { AlertDialog } from "@/components/base/modal/modal"

interface ConfirmDeleteProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** What is being deleted, e.g. "project Punggol Northshore". */
  subject: string
  onConfirm: () => void
}

export function ConfirmDelete({ isOpen, onOpenChange, subject, onConfirm }: ConfirmDeleteProps) {
  return (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Delete ${subject}?`}
      description="You can undo this right after from the toast."
      confirmLabel="Delete"
      onConfirm={onConfirm}
    />
  )
}
