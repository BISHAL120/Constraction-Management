import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export interface EntityState<T extends { id: string }> {
  items: T[]
  /** Adds a record. Pass `id` to choose it, otherwise `<prefix>-NNN` is generated. */
  add: (data: Omit<T, "id"> & { id?: string }) => T
  update: (id: string, patch: Partial<Omit<T, "id">>) => void
  remove: (id: string) => T | undefined
  /** Puts a removed record back (used by the Undo toast). */
  restore: (item: T, index?: number) => void
  reset: () => void
}

type Resetter = () => void
const resetters: Resetter[] = []
const rehydrators: Array<() => void | Promise<void>> = []

// Slices created in a lazily loaded route chunk can be created after StoreHydrator has run.
// Once the app has hydrated, such slices restore themselves as soon as they are created.
let appHydrated = false

/** Restores every persisted slice from localStorage. Called once on the client by StoreHydrator. */
export function rehydrateAllStores() {
  appHydrated = true
  rehydrators.forEach((fn) => void fn())
}

/**
 * "Reset demo data": resets loaded slices, wipes every persisted `cm:*` key (including slices
 * that are not loaded on this page) and reloads so every page starts from the seed data.
 */
export function resetAllStores() {
  resetters.forEach((fn) => fn())
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("cm:"))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // storage unavailable: the in-memory reset above is all we can do
  }
  if (typeof window !== "undefined") window.location.reload()
}

function nextId<T extends { id: string }>(prefix: string, items: T[]) {
  const max = items.reduce((acc, item) => {
    const n = Number(item.id.split("-").pop())
    return Number.isFinite(n) && n > acc ? n : acc
  }, 0)
  return `${prefix}-${String(max + 1).padStart(3, "0")}`
}

/**
 * One persisted zustand slice per entity type.
 *
 *   export const useClients = createEntityStore("clients", "CLT", clientsData)
 *   const { items, add, update, remove } = useClients()
 */
export function createEntityStore<T extends { id: string }>(
  name: string,
  idPrefix: string,
  seed: T[],
) {
  const useStore = create<EntityState<T>>()(
    persist(
      (set, get) => ({
        items: seed,
        add: (data) => {
          const item = { ...data, id: data.id ?? nextId(idPrefix, get().items) } as T
          set((s) => ({ items: [item, ...s.items] }))
          return item
        },
        update: (id, patch) =>
          set((s) => ({
            items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
          })),
        remove: (id) => {
          const found = get().items.find((i) => i.id === id)
          set((s) => ({ items: s.items.filter((i) => i.id !== id) }))
          return found
        },
        restore: (item, index = 0) =>
          set((s) => {
            if (s.items.some((i) => i.id === item.id)) return s
            const next = [...s.items]
            next.splice(Math.min(index, next.length), 0, item)
            return { items: next }
          }),
        reset: () => set({ items: seed }),
      }),
      {
        name: `cm:${name}`,
        version: 1,
        storage: createJSONStorage(() => localStorage),
        skipHydration: true,
        partialize: (s) => ({ items: s.items }),
      },
    ),
  )
  resetters.push(() => {
    useStore.getState().reset()
    useStore.persist.clearStorage()
  })
  rehydrators.push(() => useStore.persist.rehydrate())
  if (appHydrated && typeof window !== "undefined") {
    queueMicrotask(() => void useStore.persist.rehydrate())
  }
  return useStore
}
