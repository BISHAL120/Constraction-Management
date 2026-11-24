"use client"

import { useEffect, useState } from "react"

/** True for a short moment after mount, to show skeletons the way a real fetch would. */
export function useInitialLoading(ms = 350) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
  }, [ms])
  return loading
}
