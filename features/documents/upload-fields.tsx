"use client"

import { useState } from "react"
import { FileUpload, formatFileSize } from "@/components/base/file-upload/file-upload"

const EXT = ["pdf", "jpg", "jpeg", "png", "xlsx", "docx", "dwg"] as const

/** Mock upload: BoardUI FileUpload simulates progress, then reports the file. */
export function UploadPicker({ onFile, error }: { onFile: (f: { name: string; size: string }) => void; error?: string }) {
  const [name, setName] = useState("")
  return (
    <div className="sm:col-span-2">
      <FileUpload
        allowedExtensions={EXT}
        maxBytes={50 * 1024 * 1024}
        onUploadComplete={(f) => {
          setName(f.name)
          onFile({ name: f.name, size: formatFileSize(f.size) })
        }}
      />
      {name ? <p className="mt-2 text-caption-1-medium text-text-secondary">Selected: {name}</p> : null}
      {error ? <p className="mt-1 text-caption-1-medium text-text-error-primary">{error}</p> : null}
    </div>
  )
}
