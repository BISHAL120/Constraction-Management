"use client"

import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Booking } from "@/types/sales"

const statusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  active: "success",
  completed: "info",
  cancelled: "danger",
}

interface BookingListProps {
  bookings: Booking[]
}

export function BookingList({ bookings }: BookingListProps) {
  return (
    <DataTable
      columns={[
        { key: "id", label: "Booking #" },
        { key: "buyerName", label: "Buyer" },
        { key: "unitName", label: "Unit" },
        { key: "siteName", label: "Site" },
        { key: "totalPrice", label: "Price", render: (b: Booking) => `S$${b.totalPrice.toLocaleString()}` },
        { key: "downPayment", label: "Down Payment", render: (b: Booking) => `S$${b.downPayment.toLocaleString()}` },
        { key: "bookingDate", label: "Date" },
        { key: "status", label: "Status", render: (b: Booking) => (
          <StatusBadge label={b.status} variant={statusVariant[b.status]} />
        )},
      ]}
      data={bookings}
      keyExtractor={(b) => b.id}
    />
  )
}
