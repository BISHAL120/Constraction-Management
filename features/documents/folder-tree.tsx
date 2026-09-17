"use client"

import { ChevronRight, Folder } from "lucide-react"
import type { DocumentFolder } from "@/types/documents"

interface FolderTreeProps {
  folders: DocumentFolder[]
}

export function FolderTree({ folders }: FolderTreeProps) {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="mb-4 text-sm font-medium">Folders</h3>
      <div className="space-y-1">
        {folders.map((folder) => (
          <button
            key={folder.id}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent"
          >
            <div className="flex items-center gap-2">
              <ChevronRight className="size-3 text-muted-foreground" />
              <Folder className="size-4 text-amber-500" />
              <span>{folder.name}</span>
            </div>
            <span className="text-xs text-muted-foreground">{folder.documentCount}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
