import type { UnitStatus } from "./index"

export interface PropertyUnit {
  id: string
  name: string
  floor: number
  bedrooms: number
  bathrooms: number
  size: number
  facing: string
  price: number
  status: UnitStatus
  siteName: string
  floorPlan?: string
  description: string
  tenantName?: string
  buyerName?: string
}
