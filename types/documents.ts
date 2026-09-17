export interface Document {
  id: string
  name: string
  type: "drawing" | "contract" | "permit" | "report" | "photo" | "other"
  category: string
  size: string
  uploadedDate: string
  uploadedBy: string
  siteName: string
  projectName?: string
  description: string
}

export interface DocumentFolder {
  id: string
  name: string
  parentId?: string
  documentCount: number
}
