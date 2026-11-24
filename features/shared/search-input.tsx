"use client"

import { SearchField } from "@/components/base/search-field/search-field"
import { cx } from "@/utils/cx"

interface SearchInputProps {
  placeholder?: string
  value: string
  onChange: (value: string) => void
  className?: string
}

export function SearchInput({ placeholder = "Search...", value, onChange, className }: SearchInputProps) {
  return (
    <SearchField
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={cx("w-full sm:max-w-sm", className)}
    />
  )
}
