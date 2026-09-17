"use client"

import { useParams } from "next/navigation"
import { PageHeader } from "@/features/shared/page-header"
import { EmptyState } from "@/features/shared/empty-state"
import { documentsData } from "@/constants/documents"
import { FileText } from "lucide-react"
import { StatusBadge } from "@/features/shared/status-badge"

const typeVariants: Record<string, "success" | "warning" | "danger" | "info" | "neutral" | "default"> = {
  drawing: "info", contract: "default", permit: "danger", report: "success", photo: "warning", other: "neutral",
}

export default function DocumentDetailPage() {
  const params = useParams()
  const doc = documentsData.find((d) => d.id === params.documentId)

  if (!doc) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-6">
        <PageHeader title="Document Not Found" />
        <EmptyState icon={FileText} title="Document not found" />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold">{doc.name}</h1>
          <StatusBadge label={doc.type} variant={typeVariants[doc.type]} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Site</p><p className="text-sm font-medium">{doc.siteName}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Category</p><p className="text-sm font-medium">{doc.category}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Size</p><p className="text-sm font-medium">{doc.size}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">Uploaded</p><p className="text-sm font-medium">{doc.uploadedDate}</p></div>
      </div>
      <p className="text-sm text-muted-foreground">{doc.description}</p>
    </div>
  )
}
