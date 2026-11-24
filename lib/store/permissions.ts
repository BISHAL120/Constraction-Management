"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { PermissionAction } from "@/types/organization-ext"
import { autoHydrate } from "./auto-hydrate"

/** role -> module -> allowed actions. */
export type PermissionMatrix = Record<string, Record<string, PermissionAction[]>>

interface PermissionState {
  /** `null` means "use the built-in defaults from session.ts". */
  overrides: PermissionMatrix | null
  setOverrides: (matrix: PermissionMatrix | null) => void
}

export const permissionsStore = create<PermissionState>()(
  persist(
    (set) => ({ overrides: null, setOverrides: (overrides) => set({ overrides }) }),
    {
      name: "cm:permissions",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ overrides: s.overrides }),
    },
  ),
)

/** Editable roles and permissions matrix (persisted under "cm:permissions"). */
export const usePermissions = autoHydrate(permissionsStore)
