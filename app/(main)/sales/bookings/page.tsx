"use client"

import { PageHeader } from "@/features/shared/page-header"
import { BookingList } from "@/features/sales/booking-list"
import { bookingsData } from "@/constants/sales"

export default function BookingsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Bookings" description="Unit booking records and buyer information" />
      <BookingList bookings={bookingsData} />
    </div>
  )
}
