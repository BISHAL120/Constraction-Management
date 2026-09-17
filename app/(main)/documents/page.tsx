"use client"

import { PageHeader } from "@/features/shared/page-header"
import { DocumentList } from "@/features/documents/document-list"
import { FolderTree } from "@/features/documents/folder-tree"
import { documentsData, documentFoldersData } from "@/constants/documents"

export default function DocumentsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader title="Documents" description="Central document repository for all sites and projects" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <FolderTree folders={documentFoldersData} />
        </div>
        <div className="lg:col-span-3">
          <DocumentList documents={documentsData} />
        </div>
      </div>
    </div>
  )
}
