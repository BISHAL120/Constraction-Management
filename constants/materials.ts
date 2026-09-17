import type { Material, MaterialVendor, PurchaseOrder } from "@/types/materials"

export const materialsData: Material[] = [
  { id: "MAT-001", name: "Portland Cement (Grade 52.5N)", category: "Cement", unit: "Bags", stock: 500, minStock: 100, unitPrice: 8.50, siteName: "Punggol Northshore BTO", lastRestocked: "2025-03-10" },
  { id: "MAT-002", name: "Steel Reinforcement Bars (16mm)", category: "Steel", unit: "Tonnes", stock: 28, minStock: 10, unitPrice: 980, siteName: "Punggol Northshore BTO", lastRestocked: "2025-03-05" },
  { id: "MAT-003", name: "Concrete Hollow Blocks", category: "Blocks", unit: "Pieces", stock: 12000, minStock: 3000, unitPrice: 2.80, siteName: "Woodlands South Condo", lastRestocked: "2025-03-01" },
  { id: "MAT-004", name: "PVC Pipes (50mm dia)", category: "Plumbing", unit: "Metres", stock: 3500, minStock: 800, unitPrice: 4.50, siteName: "Jurong East Gateway", lastRestocked: "2025-03-12" },
  { id: "MAT-005", name: "Copper Cable (4mm²)", category: "Electrical", unit: "Metres", stock: 8000, minStock: 2000, unitPrice: 3.80, siteName: "Tampines GreenTerrace", lastRestocked: "2025-03-08" },
  { id: "MAT-006", name: "Porcelain Floor Tiles (600x600mm)", category: "Tiles", unit: "Boxes", stock: 320, minStock: 80, unitPrice: 48, siteName: "Bukit Timah Luxury Villas", lastRestocked: "2025-02-28" },
  { id: "MAT-007", name: "River Sand (Washer)", category: "Aggregates", unit: "Tonnes", stock: 180, minStock: 40, unitPrice: 55, siteName: "Punggol Northshore BTO", lastRestocked: "2025-03-10" },
  { id: "MAT-008", name: "Premium Emulsion Paint", category: "Painting", unit: "Litres", stock: 650, minStock: 200, unitPrice: 22, siteName: "Bukit Timah Luxury Villas", lastRestocked: "2025-03-01" },
  { id: "MAT-009", name: "MCB Distribution Boards", category: "Electrical", unit: "Units", stock: 28, minStock: 40, unitPrice: 85, siteName: "Jurong East Gateway", lastRestocked: "2025-02-15" },
  { id: "MAT-010", name: "Copper Pipe (15mm)", category: "Plumbing", unit: "Metres", stock: 1200, minStock: 500, unitPrice: 12, siteName: "Punggol Northshore BTO", lastRestocked: "2025-03-05" },
]

export const materialVendorsData: MaterialVendor[] = [
  { id: "VEN-001", name: "Cement Industries of Singapore", contact: "Steven Wong", email: "steven@cis.com.sg", phone: "+65-62881234", categories: ["Cement", "Aggregates"], rating: 4.5, status: "active" },
  { id: "VEN-002", name: "NatSteel Holdings Pte Ltd", contact: "Kelvin Tan", email: "kelvin@natsteel.com.sg", phone: "+65-62666688", categories: ["Steel", "Metals"], rating: 4.7, status: "active" },
  { id: "VEN-003", name: "Hup Lee Plumbing Supply", contact: "Chua Ah Soon", email: "chua@huplee.com.sg", phone: "+65-62914567", categories: ["Plumbing"], rating: 4.3, status: "active" },
  { id: "VEN-004", name: "Lian Huat Electrical Trading", contact: "Angie Ng", email: "angie@lianhuat.com.sg", phone: "+65-67472222", categories: ["Electrical"], rating: 4.1, status: "active" },
  { id: "VEN-005", name: "Hafary Holdings Limited", contact: "Lim Chee Kiang", email: "ck@hafary.com.sg", phone: "+65-64811888", categories: ["Tiles", "Stone"], rating: 4.6, status: "active" },
  { id: "VEN-006", name: "Nippon Paint Singapore", contact: "Melissa Teo", email: "melissa@nipponpaint.sg", phone: "+65-62612211", categories: ["Painting"], rating: 4.4, status: "active" },
  { id: "VEN-007", name: "Pan-United Concrete", contact: "Victor Seah", email: "victor@panunited.com.sg", phone: "+65-68238000", categories: ["Aggregates", "Concrete"], rating: 4.0, status: "inactive" },
]

export const purchaseOrdersData: PurchaseOrder[] = [
  { id: "PO-001", vendorName: "Cement Industries of Singapore", materialName: "Portland Cement", quantity: 200, unitPrice: 8.50, total: 1700, status: "delivered", orderDate: "2025-03-01", deliveryDate: "2025-03-05", siteName: "Punggol Northshore BTO" },
  { id: "PO-002", vendorName: "NatSteel Holdings Pte Ltd", materialName: "Steel Rebars", quantity: 15, unitPrice: 980, total: 14700, status: "approved", orderDate: "2025-03-08", deliveryDate: "2025-03-20", siteName: "Woodlands South Condo" },
  { id: "PO-003", vendorName: "Lian Huat Electrical Trading", materialName: "Copper Cable", quantity: 2000, unitPrice: 3.80, total: 7600, status: "pending", orderDate: "2025-03-12", deliveryDate: "2025-03-22", siteName: "Tampines GreenTerrace" },
  { id: "PO-004", vendorName: "Hup Lee Plumbing Supply", materialName: "PVC Pipes", quantity: 1000, unitPrice: 4.50, total: 4500, status: "delivered", orderDate: "2025-03-10", deliveryDate: "2025-03-14", siteName: "Jurong East Gateway" },
  { id: "PO-005", vendorName: "Hafary Holdings Limited", materialName: "Porcelain Floor Tiles", quantity: 150, unitPrice: 48, total: 7200, status: "pending", orderDate: "2025-03-15", deliveryDate: "2025-03-25", siteName: "Bukit Timah Luxury Villas" },
]
