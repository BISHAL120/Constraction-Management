import type { PaymentStatus } from "./index"

export interface Material {
  id: string
  name: string
  category: string
  unit: string
  stock: number
  minStock: number
  unitPrice: number
  siteName: string
  lastRestocked: string
}

export interface MaterialVendor {
  id: string
  name: string
  contact: string
  email: string
  phone: string
  categories: string[]
  rating: number
  status: "active" | "inactive"
}

export interface PurchaseOrder {
  id: string
  vendorName: string
  materialName: string
  quantity: number
  unitPrice: number
  total: number
  status: "pending" | "approved" | "delivered" | "cancelled"
  orderDate: string
  deliveryDate: string
  siteName: string
}
