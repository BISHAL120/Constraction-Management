// ========== Shared Types ==========

export interface Address {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface ContactInfo {
  phone: string
  email: string
  website?: string
}

export interface DateRange {
  start: Date
  end?: Date
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
}

export interface FilterOption {
  label: string
  value: string
}

export interface TableColumn<T> {
  key: keyof T | string
  label: string
  sortable?: boolean
  render?: (item: T) => React.ReactNode
}

export interface NavItem {
  label: string
  href: string
  icon: string
  badge?: number
  children?: NavItem[]
}
