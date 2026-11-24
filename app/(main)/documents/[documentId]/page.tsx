"use client"

import { useParams } from "next/navigation"
import { DocumentDetail } from "@/features/documents/document-detail"

export default function DocumentDetailPage() {
  const params = useParams<{ documentId: string }>()
  return <DocumentDetail documentId={params.documentId} />
}
