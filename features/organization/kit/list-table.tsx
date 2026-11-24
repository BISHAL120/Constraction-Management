"use client"

import { useMemo, useState, type ReactNode } from "react"
import { RiInboxLine } from "@remixicon/react"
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
import { ChevronSortDown } from "@/components/foundations/icons/chevrons"
import { cx } from "@/utils/cx"

export interface ListColumn<T> {
  id: string
  header: string
  render: (row: T) => ReactNode
  /** Returns a sortable value. Omit to make the column unsortable. */
  sortValue?: (row: T) => string | number
  className?: string
  /** Hide this column in the mobile card (first column is the card title). */
  hideInCard?: boolean
  align?: "start" | "end"
}

interface ListTableProps<T> {
  label: string
  rows: T[]
  columns: ListColumn<T>[]
  rowKey: (row: T) => string
  pageSize?: number
  /** Show skeleton rows. */
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  /** Trailing per-row actions, shown at the end of the row and card. */
  actions?: (row: T) => ReactNode
  /** Custom mobile card. Defaults to title + label/value pairs. */
  renderCard?: (row: T) => ReactNode
  defaultSort?: { id: string; dir: "asc" | "desc" }
}

export function EmptyBlock({
  title,
  description,
  action,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-button-default px-4 py-12 text-center",
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
        <RiInboxLine className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-body-medium text-text-primary">{title}</h3>
        {description && <p className="text-body-regular text-text-secondary">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/**
 * Sortable, paginated table at `md+` that becomes a stacked card list below. Handles empty and
 * loading states. Sorting is client side over the rows given.
 */
export function ListTable<T>({
  label,
  rows,
  columns,
  rowKey,
  pageSize = 8,
  isLoading,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
  actions,
  renderCard,
  defaultSort,
}: ListTableProps<T>) {
  const [sort, setSort] = useState(defaultSort ?? null)
  const [page, setPage] = useState(1)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.id === sort.id)
    if (!col?.sortValue) return rows
    const get = col.sortValue
    return [...rows].sort((a, b) => {
      const av = get(a)
      const bv = get(b)
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv))
      return sort.dir === "asc" ? cmp : -cmp
    })
  }, [rows, sort, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, totalPages)
  const pageRows = sorted.slice((current - 1) * pageSize, current * pageSize)

  const toggleSort = (id: string) =>
    setSort((s) => (s?.id === id ? (s.dir === "asc" ? { id, dir: "desc" } : null) : { id, dir: "asc" }))

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label={`Loading ${label}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <EmptyBlock title={emptyTitle} description={emptyDescription} action={emptyAction} />
  }

  const [titleCol, ...restCols] = columns

  return (
    <div className="flex flex-col gap-4">
      <div className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
        <Table aria-label={label} selectionMode="none" size="sm" className="min-w-[640px]">
          <TableHeader>
            {columns.map((c, i) => (
              <TableColumn key={c.id} id={c.id} isRowHeader={i === 0} className={c.className}>
                {c.sortValue ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(c.id)}
                    className={cx("flex cursor-pointer items-center gap-0.5", c.align === "end" && "ms-auto")}
                  >
                    {c.header}
                    <ChevronSortDown
                      className={cx(
                        "size-5 shrink-0 transition-transform duration-150",
                        sort?.id === c.id && sort.dir === "asc" && "rotate-180",
                        sort?.id === c.id ? "text-text-secondary" : "text-text-tertiary",
                      )}
                    />
                  </button>
                ) : (
                  c.header
                )}
              </TableColumn>
            ))}
            {actions ? <TableColumn id="__actions" className="w-12">{""}</TableColumn> : <></>}
          </TableHeader>
          <TableBody>
            {pageRows.map((row) => (
              <TableRow key={rowKey(row)} id={rowKey(row)}>
                {columns.map((c) => (
                  <TableCell key={c.id} className={cx(c.className, c.align === "end" && "text-end")}>
                    {c.render(row)}
                  </TableCell>
                ))}
                {actions ? <TableCell className="w-12">{actions(row)}</TableCell> : <></>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden" aria-label={label}>
        {pageRows.map((row) => (
          <li
            key={rowKey(row)}
            className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
          >
            {renderCard ? (
              renderCard(row)
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-body-medium text-text-primary">{titleCol.render(row)}</div>
                  {actions?.(row)}
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {restCols
                    .filter((c) => !c.hideInCard)
                    .map((c) => (
                      <div key={c.id} className="flex min-w-0 flex-col gap-0.5">
                        <dt className="text-caption-1-medium text-text-tertiary">{c.header}</dt>
                        <dd className="min-w-0 text-body-regular text-text-primary">{c.render(row)}</dd>
                      </div>
                    ))}
                </dl>
              </>
            )}
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-body-regular text-text-secondary sm:block">
            {(current - 1) * pageSize + 1}-{Math.min(current * pageSize, sorted.length)} of {sorted.length}
          </p>
          <Pagination page={current} totalPages={totalPages} onChange={setPage} className="sm:ms-auto" />
        </div>
      )}
    </div>
  )
}
