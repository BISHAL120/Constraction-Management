"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { RiSearchLine } from "@remixicon/react"

export interface SearchEntry {
  moduleId: string
  moduleTitle: string
  pageId: string
  title: string
  route: string
  /** Lower-cased haystack: title, route, summary, section headings. */
  haystack: string
}

export function DocsSearch({ index }: { index: SearchEntry[] }) {
  const [q, setQ] = useState("")
  const [focused, setFocused] = useState(false)

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return []
    return index
      .map((e) => {
        if (!terms.every((t) => e.haystack.includes(t))) return null
        const score = terms.reduce((s, t) => s + (e.title.toLowerCase().includes(t) ? 3 : 0) + (e.route.toLowerCase().includes(t) ? 2 : 1), 0)
        return { e, score }
      })
      .filter((x): x is { e: SearchEntry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.e)
  }, [q, index])

  return (
    <div className="relative w-full max-w-md">
      <RiSearchLine aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-foreground-icon-secondary" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder="Search the docs"
        aria-label="Search the docs"
        className="h-10 w-full rounded-full border border-border-button-default bg-background-primary-default ps-9 pe-3 text-body-regular text-text-primary outline-none placeholder:text-text-placeholder focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      />
      {focused && q.trim() ? (
        <div className="absolute inset-x-0 top-12 z-50 max-h-96 overflow-auto rounded-2xl border border-border-button-default bg-background-primary-default p-1.5 shadow-dropdown">
          {results.length === 0 ? (
            <p className="px-3 py-4 text-body-regular text-text-secondary">No results for “{q}”.</p>
          ) : (
            results.map((r) => (
              <Link
                key={`${r.moduleId}-${r.pageId}`}
                href={`/docs/${r.moduleId}#${r.pageId}`}
                className="block rounded-xl px-3 py-2 hover:bg-background-secondary-hover"
              >
                <span className="block text-body-medium text-text-primary">{r.title}</span>
                <span className="block truncate text-caption-1-regular text-text-secondary">
                  {r.moduleTitle.split(":")[0]} · {r.route}
                </span>
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  )
}
