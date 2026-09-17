"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FilterOption {
  label: string
  value: string
}

interface FilterBarProps {
  options: FilterOption[]
  selected: string
  onChange: (value: string) => void
}

export function FilterBar({ options, selected, onChange }: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          variant={selected === option.value ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(option.value)}
          className={cn(
            selected === option.value && "pointer-events-none",
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
