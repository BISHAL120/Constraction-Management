"use client"

import { Button } from "@/components/base/buttons/button"
import { cx } from "@/utils/cx"

interface FilterOption {
  label: string
  value: string
}

interface FilterBarProps {
  options: FilterOption[]
  selected: string
  onChange: (value: string) => void
  className?: string
}

/** Pill filter row. Scrolls horizontally on narrow screens instead of wrapping into a wall of buttons. */
export function FilterBar({ options, selected, onChange, className }: FilterBarProps) {
  return (
    <div
      role="group"
      aria-label="Filter"
      className={cx("-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0", className)}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          size="small"
          variant={selected === option.value ? "primary" : "secondary"}
          aria-pressed={selected === option.value}
          onClick={() => onChange(option.value)}
          className="shrink-0"
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
