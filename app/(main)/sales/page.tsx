"use client"

import { PageHeader } from "@/features/shared/page-header"
import { SalesOverview } from "@/features/sales/sales-overview"
import { BookingList } from "@/features/sales/booking-list"
import { bookingsData } from "@/constants/sales"

export default function SalesPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Sales" description="Unit bookings, sales tracking, and commission management" />
      <SalesOverview bookings={bookingsData} />
      <BookingList bookings={bookingsData} />
    </div>
  )
}
