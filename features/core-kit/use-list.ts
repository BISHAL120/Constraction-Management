"use client"

import { useMemo, useState } from "react"

interface Options<T> {
  searchText: (item: T) => string
  sorters: Record<string, (a: T, b: T) => number>
  defaultSort: string
  pageSize?: number
}

/** Search + sort + pagination over an already filtered array. */
export function useListState<T>(items: T[], { searchText, sorters, defaultSort, pageSize = 8 }: Options<T>) {
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState(defaultSort)
  const [page, setPage] = useState(1)

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase()
    const found = q ? items.filter((i) => searchText(i).toLowerCase().includes(q)) : items
    const sorter = sorters[sortKey] ?? sorters[defaultSort]
    return [...found].sort(sorter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, sortKey])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = sorted.slice((safePage - 1) * pageSize, safePage * pageSize)

  return {
    query,
    setQuery: (v: string) => {
      setQuery(v)
      setPage(1)
    },
    sortKey,
    setSortKey: (v: string) => {
      setSortKey(v)
      setPage(1)
    },
    page: safePage,
    setPage,
    pageItems,
    total: sorted.length,
    totalPages,
    all: sorted,
  }
}
