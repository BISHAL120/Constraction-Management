import type { SiteStatus } from "./index"

export interface Site {
  id: string
  name: string
  address: string
  city: string
  state: string
  status: SiteStatus
  progress: number
  projectCount: number
  workerCount: number
  budget: number
  spent: number
  startDate: string
  estimatedEndDate: string
  description: string
  imageUrl?: string
  projectIds: string[]
}
