import { toast } from "@/components/base/toast/toast"
import type { EntityState } from "@/lib/store/create-entity-store"
import type { StoreApi, UseBoundStore } from "zustand"

type EntityStore<T extends { id: string }> = UseBoundStore<StoreApi<EntityState<T>>>

/** Removes a record and shows a toast with an Undo action that restores it in place. */
export function removeWithUndo<T extends { id: string }>(
  store: EntityStore<T>,
  id: string,
  label: string,
) {
  const state = store.getState()
  const index = state.items.findIndex((i) => i.id === id)
  const removed = state.remove(id)
  if (!removed) return
  toast(`${label} deleted`, {
    status: "success",
    actions: [{ label: "Undo", onClick: () => store.getState().restore(removed, index) }],
  })
}

export const notifySaved = (label: string) => toast(`${label} saved`, { status: "success" })
export const notifyCreated = (label: string) => toast(`${label} created`, { status: "success" })
