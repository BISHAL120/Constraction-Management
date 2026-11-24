"use client"

import { useEffect } from "react"
import { rehydrateAllStores } from "@/lib/store"
import { Toaster } from "@/components/base/toast/toast"

/** Restores persisted mock data after hydration (avoids SSR mismatches) and mounts the toast region. */
export function StoreHydrator() {
  useEffect(() => {
    rehydrateAllStores()
  }, [])
  return <Toaster />
}
