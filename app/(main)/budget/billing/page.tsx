"use client"

import { PageHeader } from "@/features/shared/page-header"
import { BillingTable } from "@/features/budget/billing-table"
import { billingData } from "@/constants/budget"

export default function BillingPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Billing" description="Invoices, client billing, and payment tracking" />
      <BillingTable records={billingData} />
    </div>
  )
}
