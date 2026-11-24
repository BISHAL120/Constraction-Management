"use client"

import { useMemo, useState, type ReactNode } from "react"
import { RiArrowDownSLine, RiArrowUpDownLine, RiArrowUpSLine, RiInboxLine } from "@remixicon/react"
import { Pagination } from "@/components/base/pagination/pagination"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table"
import { cx } from "@/utils/cx"
import { EmptyState } from "./empty-state"
import { SearchInput } from "./search-input"

export interface Column<T> {
  key: keyof T | string
  label: string
  className?: string
  render?: (item: T) => ReactNode
  /** Enable header sorting. Default: true for plain key columns, false for custom `render` columns without `sortValue`. */
  sortable?: boolean
  /** Value used for sorting and (when `searchable`) searching custom-rendered columns. */
  sortValue?: (item: T) => string | number | null | undefined
  /** Hide this column in the stacked-card layout below `md`. */
  hideOnMobile?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string | number
  /** Show a search box above the table. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Custom text to match for a row. Defaults to the plain values of every column. */
  searchText?: (item: T) => string
  /** Rows per page. `0` disables pagination. Default 10. */
  pageSize?: number
  /** Makes rows clickable (table rows and mobile cards). */
  onRowClick?: (item: T) => void
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  /** Extra controls rendered next to the search box. */
  toolbar?: ReactNode
  "aria-label"?: string
  className?: string
}

type SortState = { key: string; dir: "asc" | "desc" } | null

function rawValue<T>(item: T, col: Column<T>): string | number | null | undefined {
  if (col.sortValue) return col.sortValue(item)
  const v = (item as Record<string, unknown>)[col.key as string]
  if (typeof v === "string" || typeof v === "number") return v
  if (typeof v === "boolean") return v ? 1 : 0
  return undefined
}

function cellContent<T>(item: T, col: Column<T>): ReactNode {
  if (col.render) return col.render(item)
  const v = (item as Record<string, unknown>)[col.key as string]
  return v == null ? "" : String(v)
}

function isSortable<T>(col: Column<T>) {
  return col.sortable ?? (!col.render || !!col.sortValue)
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  searchable = false,
  searchPlaceholder = "Search...",
  searchText,
  pageSize = 10,
  onRowClick,
  isLoading = false,
  emptyTitle = "No data available",
  emptyDescription,
  toolbar,
  "aria-label": ariaLabel = "Data table",
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<SortState>(null)
  const [page, setPage] = useState(1)

  const rows = useMemo(() => {
    let out = data
    const q = query.trim().toLowerCase()
    if (searchable && q) {
      out = out.filter((item) => {
        const text = searchText
          ? searchText(item)
          : columns.map((c) => rawValue(item, c)).filter((v) => v != null).join(" ")
        return text.toLowerCase().includes(q)
      })
    }
    if (sort) {
      const col = columns.find((c) => String(c.key) === sort.key)
      if (col) {
        const factor = sort.dir === "asc" ? 1 : -1
        out = [...out].sort((a, b) => {
          const va = rawValue(a, col)
          const vb = rawValue(b, col)
          if (va == null && vb == null) return 0
          if (va == null) return 1
          if (vb == null) return -1
          if (typeof va === "number" && typeof vb === "number") return (va - vb) * factor
          return String(va).localeCompare(String(vb), undefined, { numeric: true }) * factor
        })
      }
    }
    return out
  }, [data, query, searchable, searchText, sort, columns])

  const paginated = pageSize > 0
  const totalPages = paginated ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1
  const currentPage = Math.min(page, totalPages)
  const visible = paginated ? rows.slice((currentPage - 1) * pageSize, currentPage * pageSize) : rows

  const toggleSort = (key: string) =>
    setSort((s) => (!s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null))

  const [primary, ...rest] = columns
  const mobileRest = rest.filter((c) => !c.hideOnMobile)

  const showToolbar = searchable || toolbar

  return (
    <div className={cx("flex min-w-0 flex-col gap-3", className)}>
      {showToolbar && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {searchable ? (
            <SearchInput
              placeholder={searchPlaceholder}
              value={query}
              onChange={(v) => {
                setQuery(v)
                setPage(1)
              }}
            />
          ) : (
            <span />
          )}
          {toolbar}
        </div>
      )}

      {!isLoading && rows.length === 0 ? (
        <EmptyState icon={RiInboxLine} title={emptyTitle} description={emptyDescription ?? (query ? "No rows match your search." : undefined)} />
      ) : (
        <>
          {/* md and up: table */}
          <div className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
            <Table aria-label={ariaLabel} size="sm" selectionMode="none">
              <TableHeader>
                {columns.map((col, i) => {
                  const key = String(col.key)
                  const sortable = isSortable(col)
                  const dir = sort?.key === key ? sort.dir : null
                  return (
                    <TableColumn key={key} id={key} isRowHeader={i === 0} className={col.className}>
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(key)}
                          className="flex cursor-pointer items-center gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          {col.label}
                          {dir === "asc" ? (
                            <RiArrowUpSLine className="size-4" aria-hidden />
                          ) : dir === "desc" ? (
                            <RiArrowDownSLine className="size-4" aria-hidden />
                          ) : (
                            <RiArrowUpDownLine className="size-3.5 text-foreground-icon-tertiary" aria-hidden />
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </TableColumn>
                  )
                })}
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: Math.min(pageSize || 5, 5) }).map((_, r) => (
                      <TableRow key={`l-${r}`} id={`l-${r}`}>
                        {columns.map((col) => (
                          <TableCell key={String(col.key)}>
                            <Skeleton shape="text" className="h-3.5 w-24" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  : visible.map((item) => {
                      const id = String(keyExtractor(item))
                      return (
                        <TableRow
                          key={id}
                          id={id}
                          onAction={onRowClick ? () => onRowClick(item) : undefined}
                          className={onRowClick ? "cursor-pointer" : undefined}
                        >
                          {columns.map((col) => (
                            <TableCell key={String(col.key)} className={col.className}>
                              {cellContent(item, col)}
                            </TableCell>
                          ))}
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
          </div>

          {/* below md: stacked cards */}
          <ul className="flex flex-col gap-2 md:hidden" aria-label={ariaLabel}>
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <li key={i} className="rounded-3xl border border-border-button-default p-4">
                    <Skeleton shape="text" className="h-4 w-40" />
                    <Skeleton shape="text" className="mt-3 h-3.5 w-24" />
                  </li>
                ))
              : visible.map((item) => {
                  const id = String(keyExtractor(item))
                  const body = (
                    <>
                      {primary && <div className="min-w-0 text-body-medium text-text-primary">{cellContent(item, primary)}</div>}
                      {mobileRest.length > 0 && (
                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                          {mobileRest.map((col) => (
                            <div key={String(col.key)} className="flex min-w-0 flex-col gap-0.5">
                              <dt className="text-caption-1-medium text-text-tertiary">{col.label}</dt>
                              <dd className="min-w-0 break-words text-body-2-regular text-text-primary">{cellContent(item, col)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </>
                  )
                  return (
                    <li key={id}>
                      {onRowClick ? (
                        <button
                          type="button"
                          onClick={() => onRowClick(item)}
                          className="block min-h-11 w-full rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-start outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          {body}
                        </button>
                      ) : (
                        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4">{body}</div>
                      )}
                    </li>
                  )
                })}
          </ul>

          {paginated && !isLoading && totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <p className="text-body-2-regular text-text-secondary">
                {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, rows.length)} of {rows.length}
              </p>
              <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
