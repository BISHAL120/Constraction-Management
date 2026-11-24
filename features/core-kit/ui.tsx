"use client"

import Link from "next/link"
import { useEffect, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react"
import { RiFilter3Line, RiMore2Fill } from "@remixicon/react"
import { Chip, type ChipColor } from "@/components/base/badges/chip"
import { Button, buttonStyles } from "@/components/base/buttons/button"
import {
  Dropdown,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown"
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb"
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer"
import { Pagination } from "@/components/base/pagination/pagination"
import { SearchField } from "@/components/base/search-field/search-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { TabList, type TabListProps } from "@/components/base/tabs/tabs"
import { rehydrateCoreStores } from "@/lib/store/core"
import { cx } from "@/utils/cx"

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>

/** True after the first client render; lets lists show a skeleton once before the persisted data is in. */
export function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  useEffect(() => {
    rehydrateCoreStores()
  }, [])
  return <div className={cx("flex min-w-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6", className)}>{children}</div>
}

export interface Crumb {
  label: string
  href?: string
}

export function PageTop({
  title,
  description,
  actions,
  crumbs,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  crumbs?: Crumb[]
}) {
  return (
    <div className="flex flex-col gap-3">
      {crumbs && crumbs.length > 0 ? (
        <Breadcrumb>
          {crumbs.map((c, i) => (
            <BreadcrumbItem key={c.label} href={c.href} current={i === crumbs.length - 1}>
              {c.label}
            </BreadcrumbItem>
          ))}
        </Breadcrumb>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-title-2-medium text-text-primary md:text-title-1-medium">{title}</h1>
          {description ? <p className="text-body-regular text-text-secondary">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("rounded-3xl border border-border-button-default bg-background-primary-default", className)}>
      {children}
    </div>
  )
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <Card className={cx("flex min-w-0 flex-col", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2 p-4 pb-0 md:p-5 md:pb-0">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-headline-medium text-text-primary">{title}</h2>
          {description ? <p className="text-body-regular text-text-secondary">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={cx("p-4 md:p-5", bodyClassName)}>{children}</div>
    </Card>
  )
}

export function Kpi({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: Icon
}) {
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-body-regular text-text-secondary">{label}</span>
        {Icon ? (
          <span className="flex size-8 items-center justify-center rounded-lg bg-background-secondary-default text-foreground-icon-secondary">
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <span className="text-title-2-semibold text-text-primary tabular-nums">{value}</span>
      {hint ? <span className="text-caption-1-medium text-text-secondary">{hint}</span> : null}
    </Card>
  )
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">{children}</div>
}

export function Pill({ color = "neutral", children }: { color?: ChipColor; children: ReactNode }) {
  return (
    <Chip variant="caption" color={color}>
      {children}
    </Chip>
  )
}

export function Empty({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: Icon
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-button-default px-4 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-secondary">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-headline-medium text-text-primary">{title}</h3>
        {description ? <p className="text-body-regular text-text-secondary">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-72 w-full" />
    </div>
  )
}

/** A Next link that wears Button styling (client-side navigation). */
export function LinkBtn({
  href,
  children,
  variant = "secondary",
  size = "medium",
  icon: Icon,
  className,
}: {
  href: string
  children?: ReactNode
  variant?: "primary" | "secondary" | "ghost" | "danger"
  size?: "medium" | "small" | "xs"
  icon?: Icon
  className?: string
}) {
  return (
    <Link href={href} className={cx(buttonStyles.base, buttonStyles.size[size], buttonStyles.variant[variant], className)}>
      {Icon ? <Icon className={buttonStyles.icon[size]} aria-hidden /> : null}
      <span className={buttonStyles.label[size]}>{children}</span>
    </Link>
  )
}

export interface MenuAction {
  label: string
  onSelect: () => void
  icon?: Icon
  hidden?: boolean
  danger?: boolean
}

/** A "more" menu for row and card actions. */
export function RowActions({ actions, label = "Actions" }: { actions: MenuAction[]; label?: string }) {
  const [open, setOpen] = useState(false)
  const visible = actions.filter((a) => !a.hidden)
  if (visible.length === 0) return null
  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger
        aria-label={label}
        className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring md:size-8"
      >
        <RiMore2Fill className="size-5" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={label} placement="bottom end" variant="compact">
        {visible.map((a) => (
          <DropdownItem
            key={a.label}
            onSelect={() => {
              setOpen(false)
              a.onSelect()
            }}
          >
            {a.icon ? <a.icon className="size-4 shrink-0" aria-hidden /> : null}
            <span className={cx("text-body-medium", a.danger ? "text-notification-error-foreground" : "text-text-primary")}>
              {a.label}
            </span>
          </DropdownItem>
        ))}
      </DropdownPopover>
    </Dropdown>
  )
}

export interface Option {
  value: string
  label: string
}

/** Compact select for filters, with an "All" entry. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = "All",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
  allLabel?: string
}) {
  return (
    <Select
      aria-label={label}
      selectedKey={value}
      onSelectionChange={(k) => onChange(String(k))}
      className="w-full md:w-auto"
      triggerClassName="w-full md:w-auto"
    >
      <SelectItem id="all">{`${label}: ${allLabel}`}</SelectItem>
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value}>
          {o.label}
        </SelectItem>
      ))}
    </Select>
  )
}

/** Search + filters + sort row. Filters collapse into a drawer below `md`. */
export function ListToolbar({
  query,
  onQuery,
  placeholder,
  filters,
  sort,
  trailing,
}: {
  query: string
  onQuery: (v: string) => void
  placeholder: string
  filters?: ReactNode
  sort?: ReactNode
  trailing?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="flex items-center gap-2 md:w-72">
        <SearchField
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={onQuery}
          className="min-w-0 flex-1"
        />
        {filters || sort ? (
          <Button
            variant="secondary"
            iconOnly
            leadingIcon={RiFilter3Line}
            aria-label="Filters and sort"
            className="md:hidden"
            onClick={() => setOpen(true)}
          />
        ) : null}
      </div>
      <div className="hidden flex-wrap items-center gap-2 md:flex">
        {filters}
        {sort}
      </div>
      {trailing ? <div className="flex items-center gap-2 md:ms-auto">{trailing}</div> : null}
      <Drawer isOpen={open} onOpenChange={setOpen} placement="bottom">
        {() => (
          <>
            <DrawerHeader title="Filters and sort" />
            <DrawerBody>
              <div className="flex flex-col gap-3">
                {filters}
                {sort}
              </div>
            </DrawerBody>
          </>
        )}
      </Drawer>
    </div>
  )
}

export function SortSelect({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: Option[]
}) {
  return (
    <Select
      aria-label="Sort by"
      selectedKey={value}
      onSelectionChange={(k) => onChange(String(k))}
      className="w-full md:w-auto"
      triggerClassName="w-full md:w-auto"
    >
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value}>
          {`Sort: ${o.label}`}
        </SelectItem>
      ))}
    </Select>
  )
}

export function Pager({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number
  totalPages: number
  total: number
  onChange: (p: number) => void
}) {
  if (total === 0) return null
  return (
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
      <span className="text-caption-1-medium text-text-secondary">{total} results</span>
      <Pagination page={page} totalPages={totalPages} onChange={onChange} className="sm:w-auto" />
    </div>
  )
}

export function ProgressLine({ value, className }: { value: number; className?: string }) {
  const v = Math.min(100, Math.max(0, value))
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-background-tertiary-default", className)} role="presentation">
      <div className="h-full rounded-full bg-accent-500" style={{ width: `${v}%` }} />
    </div>
  )
}

/** Mobile card / desktop table switch. */
export function ResponsiveList({ table, cards }: { table: ReactNode; cards: ReactNode }) {
  return (
    <>
      <div className="hidden md:block">{table}</div>
      <div className="flex flex-col gap-3 md:hidden">{cards}</div>
    </>
  )
}

/** Plain table styled with tokens, used where the list needs custom cells. */
export function SimpleTable({
  head,
  children,
}: {
  head: { label: string; className?: string }[]
  children: ReactNode
}) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-border-button-default bg-background-primary-default">
      <table className="w-full min-w-[640px] text-start">
        <thead>
          <tr className="border-b border-border-button-default">
            {head.map((h) => (
              <th
                key={h.label}
                className={cx("px-4 py-3 text-start text-caption-1-medium text-text-secondary", h.className)}
              >
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export const tdClass = "px-4 py-3 text-body-regular text-text-primary align-middle"
export const trClass = "border-b border-border-button-default last:border-b-0 hover:bg-background-secondary-hover"

/** Tab strip that scrolls sideways on narrow screens. */
export function ScrollTabList<T extends object>(props: TabListProps<T>) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
      <TabList {...props} className="min-w-max" />
    </div>
  )
}
