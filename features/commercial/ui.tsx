"use client"

import { useEffect, useMemo, useState, type ComponentType, type DragEvent, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useController, type Control, type FieldValues, type Path } from "react-hook-form"
import { Button, buttonStyles } from "@/components/base/buttons/button"
import { Chip } from "@/components/base/badges/chip"
import { DatePicker } from "@/components/base/date-picker/date-picker"
import { Input } from "@/components/base/input/input"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { NumberField } from "@/components/base/number-field/number-field"
import { Pagination } from "@/components/base/pagination/pagination"
import { SearchField } from "@/components/base/search-field/search-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table"
import { Textarea } from "@/components/base/textarea/textarea"
import { cx } from "@/utils/cx"
import { fromCalendarDate, statusColor, toCalendarDate } from "./lib"

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>

/* ------------------------------------------------------------- surfaces */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cx("rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-5", className)}>
      {children}
    </div>
  )
}

export function SectionTitle({ title, action, hint }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-title-3-semibold text-text-primary">{title}</h2>
        {hint && <p className="text-body-regular text-text-secondary">{hint}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatTile({ label, value, hint, icon: IconCmp }: { label: string; value: ReactNode; hint?: string; icon?: Icon }) {
  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-body-regular text-text-secondary">{label}</span>
        {IconCmp && (
          <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
            <IconCmp className="size-4" aria-hidden />
          </span>
        )}
      </div>
      <span className="text-title-1-medium text-text-primary">{value}</span>
      {hint && <span className="text-caption-1-medium text-text-secondary">{hint}</span>}
    </Card>
  )
}

export function EmptyBlock({
  icon: IconCmp, title, description, action,
}: { icon?: Icon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-button-default px-4 py-12 text-center">
      {IconCmp && (
        <span className="flex size-12 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
          <IconCmp className="size-6" aria-hidden />
        </span>
      )}
      <h3 className="text-body-medium text-text-primary">{title}</h3>
      {description && <p className="max-w-sm text-body-regular text-text-secondary">{description}</p>}
      {action}
    </div>
  )
}

export function Tag({ children, color }: { children: ReactNode; color?: Parameters<typeof Chip>[0]["color"] }) {
  const label = typeof children === "string" ? children : ""
  return (
    <Chip variant="caption" color={color ?? statusColor(label)} className="capitalize">
      {children}
    </Chip>
  )
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-2xl" />
      ))}
    </div>
  )
}

/** Shows a skeleton briefly on first mount so list routes feel consistent. */
export function useMounted(delay = 250) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return ready
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">{children}</div>
}

export function SubNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Section" className="-mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:px-0">
      {links.map((l) => {
        const active = pathname === l.href
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cx(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-body-medium transition-colors",
              active
                ? "bg-background-tertiary-default text-text-primary"
                : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
            )}
          >
            {l.label}
          </Link>
        )
      })}
    </nav>
  )
}

/* ---------------------------------------------------------------- filters */

export interface Option { value: string; label: string }

export function SelectBox({
  label, value, onChange, options, className, placeholder,
}: { label: string; value: string; onChange: (v: string) => void; options: Option[]; className?: string; placeholder?: string }) {
  return (
    <Select
      aria-label={label}
      label={undefined}
      placeholder={placeholder ?? label}
      selectedKey={value}
      onSelectionChange={(k) => onChange(String(k))}
      className={cx("min-w-0", className)}
      triggerClassName="w-full"
    >
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value}>{o.label}</SelectItem>
      ))}
    </Select>
  )
}

export function Toolbar({
  search, onSearch, placeholder, children, actions,
}: { search: string; onSearch: (v: string) => void; placeholder: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <SearchField aria-label={placeholder} placeholder={placeholder} value={search} onChange={onSearch} className="w-full lg:max-w-xs" />
      <div className="grid flex-1 grid-cols-2 gap-2 sm:flex sm:flex-wrap">{children}</div>
      {actions && <div className="flex flex-wrap gap-2 lg:ms-auto">{actions}</div>}
    </div>
  )
}

export function usePaged<T>(items: T[], size = 8) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(page, pages)
  const slice = useMemo(() => items.slice((current - 1) * size, current * size), [items, current, size])
  return { page: current, pages, setPage, slice }
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null
  return (
    <div className="flex justify-center pt-2">
      <Pagination page={page} totalPages={pages} onChange={onChange} />
    </div>
  )
}

/* ------------------------------------------------------------------ table */

export interface Col<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

/** BoardUI table from md up, stacked cards below. */
export function ResponsiveList<T extends { id: string }>({
  label, rows, columns, card, onRowAction,
}: { label: string; rows: T[]; columns: Col<T>[]; card: (row: T) => ReactNode; onRowAction?: (row: T) => void }) {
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
              <TableRow key={r.id} id={r.id} onAction={onRowAction ? () => onRowAction(r) : undefined}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.className}>{c.cell(r)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
            {card(r)}
          </li>
        ))}
      </ul>
    </>
  )
}

export function KeyValue({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-body-regular text-text-secondary">{label}</span>
      <span className="text-end text-body-medium text-text-primary">{children}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ forms */

export function FormDialog({
  isOpen, onOpenChange, title, description, submitLabel = "Save", size = "md", onSubmit, children,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description?: string
  submitLabel?: string
  size?: "sm" | "md" | "lg" | "xl"
  /** Use `form.handleSubmit(save)`; `save` should call onOpenChange(false) itself. */
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  children: ReactNode
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size={size}>
      {({ close }) => (
        <form onSubmit={onSubmit} noValidate>
          <ModalHeader title={title} description={description} />
          <ModalBody>
            <div className="flex flex-col gap-4">{children}</div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" type="button" onClick={close}>Cancel</Button>
            <Button type="submit">{submitLabel}</Button>
          </ModalFooter>
        </form>
      )}
    </Modal>
  )
}

interface FieldProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
}

function errText(e: unknown) {
  return e && typeof e === "object" && "message" in e ? String((e as { message?: string }).message) : undefined
}

export function FInput<T extends FieldValues>({
  control, name, label, type, placeholder, hint,
}: FieldProps<T> & { type?: string; placeholder?: string; hint?: string }) {
  const { field, fieldState } = useController({ control, name })
  return (
    <Input
      label={label}
      type={type}
      placeholder={placeholder}
      hint={hint}
      value={String(field.value ?? "")}
      onChange={field.onChange}
      onBlur={field.onBlur}
      isInvalid={!!fieldState.error}
      errorMessage={errText(fieldState.error)}
    />
  )
}

export function FTextarea<T extends FieldValues>({ control, name, label, rows = 3 }: FieldProps<T> & { rows?: number }) {
  const { field, fieldState } = useController({ control, name })
  return (
    <Textarea
      label={label}
      rows={rows}
      value={String(field.value ?? "")}
      onChange={field.onChange}
      isInvalid={!!fieldState.error}
    />
  )
}

export function FNumber<T extends FieldValues>({
  control, name, label, min = 0, step, hint,
}: FieldProps<T> & { min?: number; step?: number; hint?: string }) {
  const { field, fieldState } = useController({ control, name })
  return (
    <div className="flex flex-col gap-1">
      <NumberField
        label={label}
        hint={hint}
        minValue={min}
        step={step}
        value={Number(field.value ?? 0)}
        onChange={(v) => field.onChange(Number.isNaN(v) ? 0 : v)}
        isInvalid={!!fieldState.error}
      />
      {fieldState.error && <span className="text-caption-1-medium text-text-error-primary">{errText(fieldState.error)}</span>}
    </div>
  )
}

export function FSelect<T extends FieldValues>({
  control, name, label, options, placeholder,
}: FieldProps<T> & { options: Option[]; placeholder?: string }) {
  const { field, fieldState } = useController({ control, name })
  return (
    <div className="flex flex-col gap-1">
      <Select
        label={label}
        placeholder={placeholder ?? "Select"}
        selectedKey={field.value ? String(field.value) : null}
        onSelectionChange={(k) => field.onChange(String(k))}
        triggerClassName="w-full"
        className="w-full"
        isInvalid={!!fieldState.error}
      >
        {options.map((o) => (
          <SelectItem key={o.value} id={o.value}>{o.label}</SelectItem>
        ))}
      </Select>
      {fieldState.error && <span className="text-caption-1-medium text-text-error-primary">{errText(fieldState.error)}</span>}
    </div>
  )
}

export function FDate<T extends FieldValues>({ control, name, label }: FieldProps<T>) {
  const { field, fieldState } = useController({ control, name })
  return (
    <div className="flex flex-col gap-1">
      <span className="text-body-medium text-text-primary">{label}</span>
      <DatePicker aria-label={label} value={toCalendarDate(field.value)} onChange={(d) => field.onChange(fromCalendarDate(d))} className="w-full" />
      {fieldState.error && <span className="text-caption-1-medium text-text-error-primary">{errText(fieldState.error)}</span>}
    </div>
  )
}

/** Standalone date input for non-RHF dialogs. */
export function DateBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-body-medium text-text-primary">{label}</span>
      <DatePicker aria-label={label} value={toCalendarDate(value)} onChange={(d) => onChange(fromCalendarDate(d))} className="w-full" />
    </div>
  )
}

/* ----------------------------------------------------------------- kanban */

export interface KanbanColumn { key: string; title: string }

/** Drag-and-drop board with a move-to menu on every card for touch screens. */
export function KanbanBoard<T extends { id: string }>({
  columns, items, columnOf, onMove, renderCard, canMove = true, columnFooter,
}: {
  columns: KanbanColumn[]
  items: T[]
  columnOf: (item: T) => string
  onMove: (item: T, column: string) => void
  renderCard: (item: T) => ReactNode
  canMove?: boolean
  columnFooter?: (column: KanbanColumn, items: T[]) => ReactNode
}) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<string | null>(null)

  const drop = (e: DragEvent, col: string) => {
    e.preventDefault()
    const item = items.find((i) => i.id === dragId)
    setDragId(null)
    setOver(null)
    if (item && columnOf(item) !== col) onMove(item, col)
  }

  return (
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
      {columns.map((col) => {
        const colItems = items.filter((i) => columnOf(i) === col.key)
        return (
          <section
            key={col.key}
            aria-label={col.title}
            onDragOver={(e) => { if (canMove) { e.preventDefault(); setOver(col.key) } }}
            onDragLeave={() => setOver((o) => (o === col.key ? null : o))}
            onDrop={(e) => canMove && drop(e, col.key)}
            className={cx(
              "flex w-72 shrink-0 snap-start flex-col gap-2 rounded-3xl border bg-background-secondary-default p-3",
              over === col.key ? "border-border-focus-ring" : "border-border-button-default",
            )}
          >
            <header className="flex items-center justify-between px-1">
              <h3 className="text-body-medium text-text-primary">{col.title}</h3>
              <Chip variant="caption" color="neutral">{colItems.length}</Chip>
            </header>
            <div className="flex min-h-16 flex-col gap-2">
              {colItems.map((item) => (
                <article
                  key={item.id}
                  draggable={canMove}
                  onDragStart={() => setDragId(item.id)}
                  onDragEnd={() => { setDragId(null); setOver(null) }}
                  className={cx(
                    "rounded-2xl border border-border-button-default bg-background-primary-default p-3",
                    canMove && "cursor-grab active:cursor-grabbing",
                    dragId === item.id && "opacity-50",
                  )}
                >
                  {renderCard(item)}
                  {canMove && (
                    <div className="mt-2">
                      <Select
                        aria-label="Move to stage"
                        placeholder="Move to..."
                        size="sm"
                        selectedKey={null}
                        onSelectionChange={(k) => onMove(item, String(k))}
                        className="w-full"
                        triggerClassName="w-full"
                      >
                        {columns.filter((c) => c.key !== col.key).map((c) => (
                          <SelectItem key={c.key} id={c.key}>{c.title}</SelectItem>
                        ))}
                      </Select>
                    </div>
                  )}
                </article>
              ))}
              {colItems.length === 0 && <p className="px-1 py-3 text-caption-1-medium text-text-secondary">No items</p>}
            </div>
            {columnFooter?.(col, colItems)}
          </section>
        )
      })}
    </div>
  )
}

/** Client-side navigation styled as a BoardUI button. */
export function LinkButton({
  href, children, variant = "secondary", size = "medium", className,
}: { href: string; children: ReactNode; variant?: "primary" | "secondary" | "ghost"; size?: "medium" | "small"; className?: string }) {
  return (
    <Link href={href} className={cx(buttonStyles.base, buttonStyles.size[size], buttonStyles.variant[variant], className)}>
      <span className={buttonStyles.label[size]}>{children}</span>
    </Link>
  )
}
