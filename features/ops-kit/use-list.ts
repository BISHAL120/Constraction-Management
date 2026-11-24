"use client"

import { useMemo, useState } from "react"

export interface ListOptions<T> {
  items: T[]
  search?: (item: T, q: string) => boolean
  filters?: Record<string, (item: T, value: string) => boolean>
  sorters?: Record<string, (a: T, b: T) => number>
  defaultSort?: string
  pageSize?: number
}

/** Search + filters + sort + pagination state for any list. */
export function useList<T>({ items, search, filters = {}, sorters = {}, defaultSort, pageSize = 8 }: ListOptions<T>) {
  const [q, setQ] = useState("")
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [sort, setSort] = useState(defaultSort ?? Object.keys(sorters)[0] ?? "")
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let out = items
    if (q.trim() && search) out = out.filter((i) => search(i, q.trim().toLowerCase()))
    for (const [key, fn] of Object.entries(filters)) {
      const v = filterValues[key]
      if (v && v !== "all") out = out.filter((i) => fn(i, v))
    }
    const sorter = sorters[sort]
    return sorter ? [...out].sort(sorter) : out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, q, filterValues, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)

  const rows = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage, pageSize])

  return {
    q,
    setQ: (v: string) => { setQ(v); setPage(1) },
    filterValues,
    setFilter: (k: string, v: string) => { setFilterValues((s) => ({ ...s, [k]: v })); setPage(1) },
    sort,
    setSort,
    page: safePage,
    setPage,
    totalPages,
    total: filtered.length,
    rows,
    filtered,
    hasFilters: !!q || Object.values(filterValues).some((v) => v && v !== "all"),
    clear: () => { setQ(""); setFilterValues({}); setPage(1) },
  }
}
