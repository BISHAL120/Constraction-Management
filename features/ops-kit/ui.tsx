"use client"

import { useEffect, useState, type ComponentType, type ReactNode } from "react"
import { RiAddLine, RiFilter3Line, RiInboxLine, RiMore2Fill } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Chip, type ChipColor } from "@/components/base/badges/chip"
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown"
import { Pagination } from "@/components/base/pagination/pagination"
import { SearchField } from "@/components/base/search-field/search-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table"
import { rehydrateOpsStores } from "@/lib/store/ops"
import { cx } from "@/utils/cx"

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>

/** Loads persisted data for ops slices and fakes a short load so skeletons render. */
export function useReady(ms = 350) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    rehydrateOpsStores()
    const t = setTimeout(() => setReady(true), ms)
    return () => clearTimeout(t)
  }, [ms])
  return ready
}

export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-title-2-medium text-text-primary">{title}</h1>
          {description ? <p className="mt-1 text-body-regular text-text-secondary">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </div>
  )
}

export function Card({
  title,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title?: ReactNode
  actions?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}) {
  return (
    <section className={cx("min-w-0 rounded-3xl border border-border-button-default bg-background-primary-default", className)}>
      {title || actions ? (
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 md:px-5 md:pt-5">
          <h2 className="text-headline-medium text-text-primary">{title}</h2>
          {actions}
        </header>
      ) : null}
      <div className={cx("p-4 md:p-5", bodyClassName)}>{children}</div>
    </section>
  )
}

export function KpiGrid({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 }) {
  return (
    <div className={cx("grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4", cols === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
      {children}
    </div>
  )
}

export function Kpi({
  label,
  value,
  hint,
  icon: IconC,
  tone = "default",
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: Icon
  tone?: "default" | "danger" | "warning" | "success"
}) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-body-regular text-text-secondary">{label}</span>
        {IconC ? (
          <span className="flex size-8 items-center justify-center rounded-xl bg-background-secondary-default">
            <IconC className="size-4 text-foreground-icon-secondary" aria-hidden />
          </span>
        ) : null}
      </div>
      <span
        className={cx(
          "text-title-2-medium",
          tone === "danger" ? "text-text-error-primary" : "text-text-primary",
        )}
      >
        {value}
      </span>
      {hint ? <span className="text-caption-1-medium text-text-tertiary">{hint}</span> : null}
    </div>
  )
}

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "purple" | "orange"
const toneColor: Record<Tone, ChipColor> = {
  success: "lime", warning: "yellow", danger: "rose", info: "blue", neutral: "neutral", purple: "purple", orange: "orange",
}
export function Tag({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <Chip variant="caption" color={toneColor[tone]} className={className}>
      {children}
    </Chip>
  )
}

export function Empty({
  title,
  description,
  action,
  icon: IconC = RiInboxLine,
}: {
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  icon?: Icon
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-button-default px-4 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default">
        <IconC className="size-6 text-foreground-icon-tertiary" aria-hidden />
      </span>
      <div>
        <h3 className="text-body-medium text-text-primary">{title}</h3>
        {description ? <p className="mt-1 text-body-regular text-text-secondary">{description}</p> : null}
      </div>
      {action ? (
        <Button size="small" leadingIcon={RiAddLine} onClick={action.onClick}>
          {action.label}
        </Button>
      ) : null}
    </div>
  )
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-busy className="flex flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-2xl border border-border-button-default p-4">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="hidden h-4 w-1/5 sm:block" />
          <Skeleton className="ms-auto h-6 w-20" />
        </div>
      ))}
    </div>
  )
}

export function KpiSkeleton() {
  return (
    <div aria-busy className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-28 rounded-3xl" />
      ))}
    </div>
  )
}

export interface Opt {
  value: string
  label: string
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = "All",
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Opt[]
  allLabel?: string
  className?: string
}) {
  const items = [{ value: "all", label: `${allLabel}` }, ...options]
  return (
    <Select
      aria-label={label}
      size="sm"
      className={cx("min-w-0", className)}
      selectedKey={value || "all"}
      onSelectionChange={(k) => onChange(String(k))}
    >
      {items.map((o) => (
        <SelectItem key={o.value} id={o.value} textValue={o.label}>
          {o.value === "all" ? `${label}: ${o.label}` : o.label}
        </SelectItem>
      ))}
    </Select>
  )
}

export function Toolbar({
  q,
  onQ,
  placeholder = "Search...",
  children,
  trailing,
}: {
  q: string
  onQ: (v: string) => void
  placeholder?: string
  children?: ReactNode
  trailing?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      <SearchField aria-label={placeholder} placeholder={placeholder} value={q} onChange={onQ} className="w-full md:w-72" />
      <div className="flex flex-wrap items-center gap-2">
        {children ? <RiFilter3Line className="hidden size-4 text-foreground-icon-tertiary md:block" aria-hidden /> : null}
        {children}
      </div>
      {trailing ? <div className="md:ms-auto">{trailing}</div> : null}
    </div>
  )
}

export function SortSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: Opt[] }) {
  return (
    <Select aria-label="Sort by" size="sm" selectedKey={value} onSelectionChange={(k) => onChange(String(k))}>
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value} textValue={o.label}>
          Sort: {o.label}
        </SelectItem>
      ))}
    </Select>
  )
}

export function Pager({ page, totalPages, total, onChange }: { page: number; totalPages: number; total: number; onChange: (p: number) => void }) {
  if (total === 0) return null
  return (
    <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
      <span className="text-body-regular text-text-secondary">{total} result{total === 1 ? "" : "s"}</span>
      {totalPages > 1 ? <Pagination page={page} totalPages={totalPages} onChange={onChange} /> : null}
    </div>
  )
}

export interface MenuAction {
  label: string
  onClick: () => void
  hidden?: boolean
  danger?: boolean
}

export function RowMenu({ actions, label = "Row actions" }: { actions: MenuAction[]; label?: string }) {
  const [open, setOpen] = useState(false)
  const visible = actions.filter((a) => !a.hidden)
  if (visible.length === 0) return null
  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger
        aria-label={label}
        className="flex size-9 items-center justify-center rounded-lg text-foreground-icon-secondary hover:bg-background-secondary-hover"
      >
        <RiMore2Fill className="size-5" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={label} placement="bottom end" variant="compact" className="min-w-44">
        {visible.map((a) => (
          <DropdownItem
            key={a.label}
            onSelect={() => {
              setOpen(false)
              a.onClick()
            }}
            className={a.danger ? "text-text-error-primary" : undefined}
          >
            {a.label}
          </DropdownItem>
        ))}
      </DropdownPopover>
    </Dropdown>
  )
}

export interface Column<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

/** Table at md+, stacked cards below. `card` renders the mobile card for a row. */
export function ResponsiveTable<T>({
  rows,
  columns,
  rowKey,
  card,
  label,
  onRowClick,
}: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  card: (row: T) => ReactNode
  label: string
  onRowClick?: (row: T) => void
}) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
        <Table aria-label={label} size="sm">
          <TableHeader>
            {columns.map((c, i) => (
              <TableColumn key={c.key} id={c.key} isRowHeader={i === 0} className={c.className}>
                {c.header}
              </TableColumn>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={rowKey(r)} id={rowKey(r)} onAction={onRowClick ? () => onRowClick(r) : undefined}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.className}>
                    {c.cell(r)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)} className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
            {card(r)}
          </li>
        ))}
      </ul>
    </>
  )
}

export function CardRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-caption-1-medium text-text-tertiary">{label}</span>
      <span className="min-w-0 text-end text-body-regular text-text-primary">{children}</span>
    </div>
  )
}

export function ProgressBarLite({ value, tone }: { value: number; tone?: "ok" | "warn" | "bad" }) {
  const pct = Math.max(0, Math.min(100, value))
  const color = tone === "bad" ? "bg-notification-error-foreground" : tone === "warn" ? "bg-chart-8-active" : "bg-accent-500"
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-chart-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Stars({ value }: { value: number }) {
  return <span className="text-body-medium text-text-primary">{value.toFixed(1)} <span className="text-chart-8-active">★</span></span>
}

export function ChartTooltip({ active, payload, label, money = true }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string | number; money?: boolean }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border-button-default bg-background-primary-default px-3 py-2 shadow-sm">
      <div className="text-caption-1-semibold text-text-primary">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-caption-1-medium text-text-secondary">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: {money ? `S$${Math.round(p.value ?? 0).toLocaleString("en-SG")}` : p.value}
        </div>
      ))}
    </div>
  )
}
