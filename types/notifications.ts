export interface Notification {
  id: string
  title: string
  message: string
  type: "task" | "payment" | "approval" | "alert" | "info"
  read: boolean
  createdAt: string
  relatedId?: string
  relatedUrl?: string
}
