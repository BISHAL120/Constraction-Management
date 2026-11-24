"use client"

import { useEffect } from "react"
import type { StoreApi, UseBoundStore } from "zustand"

interface PersistApi {
  hasHydrated: () => boolean
  rehydrate: () => unknown
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PersistedStore = UseBoundStore<StoreApi<any>> & { persist: PersistApi }

/** Rehydrates a `skipHydration` persisted store from localStorage once (client only). */
export function ensureHydrated(store: { persist: PersistApi }) {
  if (typeof window === "undefined") return
  if (!store.persist.hasHydrated()) void store.persist.rehydrate()
}

/**
 * Wraps a persisted zustand store so the first component that uses it restores the saved
 * state after mount (no SSR mismatch). Slices that are not listed in `lib/store/index.ts`
 * (so not covered by StoreHydrator) use this. `getState`/`setState`/`persist` keep working.
 */
export function autoHydrate<T extends PersistedStore>(store: T): T {
  const hook = ((selector?: unknown) => {
    useEffect(() => {
      ensureHydrated(store)
    }, [])
    return (store as unknown as (s?: unknown) => unknown)(selector)
  }) as unknown as T
  return Object.assign(hook, store)
}
