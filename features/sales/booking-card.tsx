"use client"

import { Phone, Mail, CalendarDays } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"
import type { Booking } from "@/types/sales"

const statusVariant: Record<string, "success" | "warning" | "danger" | "info"> = {
  active: "success",
  completed: "info",
  cancelled: "danger",
}

interface BookingCardProps {
  booking: Booking
}

export function BookingCard({ booking }: BookingCardProps) {
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium">{booking.buyerName}</h3>
          <StatusBadge label={booking.status} variant={statusVariant[booking.status]} />
        </div>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{booking.unitName}</p>

      <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-1"><Phone className="size-3" />{booking.buyerPhone}</div>
        <div className="flex items-center gap-1"><Mail className="size-3" />{booking.buyerEmail}</div>
        <div className="flex items-center gap-1"><CalendarDays className="size-3" />Booked: {booking.bookingDate}</div>
      </div>

      <div className="mt-3 flex justify-between text-sm">
        <span className="text-muted-foreground">Total: <span className="font-medium text-foreground">S${booking.totalPrice.toLocaleString()}</span></span>
        <span className="text-muted-foreground">Down: <span className="font-medium text-foreground">S$${booking.downPayment.toLocaleString()}</span></span>
      </div>
    </div>
  )
}
