"use client"

import { useMemo } from "react"
import { toast } from "@/components/base/toast/toast"
import { useArchived } from "@/lib/store/core"
import type { ArchivedEntity } from "@/types/core-ext"

/** Archive flags for sites, projects, teams and workers, persisted in their own slice. */
export function useArchive(kind: ArchivedEntity["kind"]) {
  const { items, add, remove } = useArchived()
  const ids = useMemo(() => new Set(items.filter((i) => i.kind === kind).map((i) => i.id)), [items, kind])
  return {
    ids,
    isArchived: (id: string) => ids.has(id),
    toggle: (id: string, label: string) => {
      if (ids.has(id)) {
        remove(id)
        toast(`${label} restored`, { status: "success" })
      } else {
        add({ id, kind })
        toast(`${label} archived`, {
          status: "success",
          actions: [{ label: "Undo", onClick: () => useArchived.getState().remove(id) }],
        })
      }
    },
  }
}
