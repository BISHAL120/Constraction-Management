import type { DocumentFolder } from "@/types/documents"
import type { DocumentX } from "@/types/ops-ext"
import { daysUntil } from "@/features/ops-kit/format"
import type { Tone } from "@/features/ops-kit/ui"

export const DOC_TYPES = ["drawing", "contract", "permit", "report", "photo", "other"] as const
export const typeTone: Record<string, Tone> = { drawing: "info", contract: "purple", permit: "danger", report: "success", photo: "warning", other: "neutral" }
export const approvalTone: Record<string, Tone> = { none: "neutral", pending: "warning", approved: "success", rejected: "danger", signed: "purple" }

/** Folder a document lives in: explicit folderId, else inferred from its type and category. */
export function folderOf(d: DocumentX): string | undefined {
  if (d.folderId) return d.folderId
  switch (d.type) {
    case "drawing":
      return /engineer|structur/i.test(d.category) ? "FLDR-006" : "FLDR-001"
    case "permit":
      return "FLDR-002"
    case "contract":
      return "FLDR-003"
    case "report":
      return "FLDR-004"
    case "photo":
      return "FLDR-005"
    default:
      return undefined
  }
}

export function descendantIds(folders: DocumentFolder[], id: string): string[] {
  const kids = folders.filter((f) => f.parentId === id)
  return [id, ...kids.flatMap((k) => descendantIds(folders, k.id))]
}

export function docExpiry(d: DocumentX): { label: string; tone: Tone } | null {
  if (!d.expiryDate) return null
  const n = daysUntil(d.expiryDate)
  if (n < 0) return { label: `Expired ${-n}d ago`, tone: "danger" }
  if (n <= 30) return { label: `Expires in ${n}d`, tone: "warning" }
  return { label: "Valid", tone: "success" }
}

export const extOf = (d: DocumentX) => (d.type === "photo" ? "jpg" : d.type === "other" ? "docx" : "pdf")
