"use client"

import { PageHeader } from "@/features/shared/page-header"
import { InstallmentPlan } from "@/features/sales/installment-plan"
import { installmentPlansData } from "@/constants/sales"

export default function InstallmentsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Installments" description="Payment plan tracking and collection management" />
      <InstallmentPlan installments={installmentPlansData} />
    </div>
  )
}
