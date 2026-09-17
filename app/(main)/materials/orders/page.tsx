"use client"

import { PageHeader } from "@/features/shared/page-header"
import { PurchaseOrderList } from "@/features/materials/purchase-order-list"
import { purchaseOrdersData } from "@/constants/materials"

export default function PurchaseOrdersPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Purchase Orders" description="Order management and goods receipt" />
      <PurchaseOrderList orders={purchaseOrdersData} />
    </div>
  )
}
