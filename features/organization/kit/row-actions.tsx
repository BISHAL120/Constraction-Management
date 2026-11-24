"use client"

import { RiDeleteBin6Line, RiEditLine, RiMore2Fill, type RemixiconComponentType } from "@remixicon/react"
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown"

export interface RowAction {
  label: string
  icon?: RemixiconComponentType
  onSelect: () => void
  hidden?: boolean
}

/** Overflow menu for a row or card. Defaults: Edit and Delete. */
export function RowActions({ name, actions }: { name: string; actions: RowAction[] }) {
  const visible = actions.filter((a) => !a.hidden)
  if (visible.length === 0) return null
  return (
    <Dropdown>
      <DropdownTrigger
        aria-label={`Actions for ${name}`}
        className="flex size-9 items-center justify-center rounded-2lg border border-border-button-default bg-background-primary-default text-foreground-icon-secondary shadow-xs hover:bg-background-primary-hover"
      >
        <RiMore2Fill className="size-4" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={`Actions for ${name}`} placement="bottom end" className="w-[200px] p-2">
        <DropdownGroup>
          {visible.map((a) => {
            const Icon = a.icon
            return (
              <DropdownItem key={a.label} onSelect={a.onSelect} className="px-2 py-1.5">
                {Icon && <Icon className="size-[18px] shrink-0 text-foreground-icon-secondary" aria-hidden />}
                <span className="truncate text-body-medium text-text-primary">{a.label}</span>
              </DropdownItem>
            )
          })}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  )
}

export const editAction = (onSelect: () => void, hidden?: boolean): RowAction => ({
  label: "Edit",
  icon: RiEditLine,
  onSelect,
  hidden,
})
export const deleteAction = (onSelect: () => void, hidden?: boolean): RowAction => ({
  label: "Delete",
  icon: RiDeleteBin6Line,
  onSelect,
  hidden,
})
