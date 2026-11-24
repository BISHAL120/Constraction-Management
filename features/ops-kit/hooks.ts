"use client"

import { useMemo } from "react"
import { useSites } from "@/lib/store"
import { useSession } from "@/lib/store/session"
import type { Opt } from "./ui"

export function useSiteOptions(): Opt[] {
  const sites = useSites((s) => s.items)
  return useMemo(() => sites.map((s) => ({ value: s.name, label: s.name })), [sites])
}

export function useActor() {
  return useSession((s) => s.role) as string
}

export const opt = (values: readonly string[]): Opt[] => values.map((v) => ({ value: v, label: v }))
