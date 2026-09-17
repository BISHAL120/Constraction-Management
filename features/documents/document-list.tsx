"use client"

import { useState, useMemo } from "react"
import { SearchInput } from "@/features/shared/search-input"
import { DataTable } from "@/features/shared/data-table"
import { StatusBadge } from "@/features/shared/status-badge"
import { FileText, Image, File, FileCheck } from "lucide-react"
import type { Document } from "@/types/documents"

const typeVariants: Record<string, "success" | "warning" | "danger" | "info" | "neutral" | "default"> = {
  drawing: "info",
  contract: "default",
  permit: "danger",
  report: "success",
  photo: "warning",
  other: "neutral",
}

interface DocumentListProps {
  documents: Document[]
}

export function DocumentList({ documents }: DocumentListProps) {
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    if (!search) return documents
    return documents.filter((d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase())
    )
  }, [documents, search])

  return (
    <div className="space-y-4">
      <SearchInput placeholder="Search documents..." value={search} onChange={setSearch} />
      <DataTable
        columns={[
          { key: "name", label: "Name", render: (d: Document) => (
            <div className="flex items-center gap-2">
              {d.type === "drawing" && <FileText className="size-4 text-blue-500" />}
              {d.type === "photo" && <Image className="size-4 text-amber-500" />}
              {d.type === "contract" && <FileCheck className="size-4 text-emerald-500" />}
              {(d.type === "permit" || d.type === "report" || d.type === "other") && <File className="size-4 text-muted-foreground" />}
              <span className="font-medium">{d.name}</span>
            </div>
          )},
          { key: "type", label: "Type", render: (d: Document) => (
            <StatusBadge label={d.type} variant={typeVariants[d.type]} />
          )},
          { key: "siteName", label: "Site" },
          { key: "size", label: "Size" },
          { key: "uploadedDate", label: "Uploaded" },
          { key: "uploadedBy", label: "By" },
        ]}
        data={filtered}
        keyExtractor={(d) => d.id}
      />
    </div>
  )
}
