import type { Document, DocumentFolder } from "@/types/documents"

export const documentsData: Document[] = [
  { id: "DOC-001", name: "Punggol Northshore - Structural Drawings", type: "drawing", category: "Architectural", size: "28.5 MB", uploadedDate: "2024-02-10", uploadedBy: "DP Architects", siteName: "Punggol Northshore BTO", projectName: "Punggol Northshore Structure", description: "Complete structural engineering drawings for 7 residential blocks." },
  { id: "DOC-002", name: "Jurong East - URA Clearance", type: "permit", category: "Legal", size: "3.2 MB", uploadedDate: "2024-05-15", uploadedBy: "Legal Team", siteName: "Jurong East Gateway", description: "Urban Redevelopment Authority planning permission and clearance certificate." },
  { id: "DOC-003", name: "Cement Supply Contract - CIS", type: "contract", category: "Vendor", size: "2.1 MB", uploadedDate: "2024-02-20", uploadedBy: "Procurement", siteName: "Punggol Northshore BTO", description: "Supply agreement with Cement Industries of Singapore for 24 months." },
  { id: "DOC-004", name: "Tampines - Progress Photos March", type: "photo", category: "Progress", size: "185 MB", uploadedDate: "2025-03-28", uploadedBy: "Project Manager", siteName: "Tampines GreenTerrace", projectName: "Tampines GreenTerrace Electrical", description: "Site progress photographs for March 2025 showing near-complete electrical works." },
  { id: "DOC-005", name: "Woodlands South - Monthly Progress Report", type: "report", category: "Progress", size: "5.8 MB", uploadedDate: "2025-03-31", uploadedBy: "Project Manager", siteName: "Woodlands South Condo", projectName: "Woodlands South Construction", description: "Monthly progress report including BCA compliance, budget, and timeline updates." },
  { id: "DOC-006", name: "Bukit Timah - Interior Design Plans", type: "drawing", category: "Design", size: "52 MB", uploadedDate: "2025-02-15", uploadedBy: "Design Studio", siteName: "Bukit Timah Luxury Villas", projectName: "Bukit Timah Villa Interiors", description: "Detailed interior design plans and 3D renderings for show villa." },
  { id: "DOC-007", name: "Building Plan Approval - BCA", type: "permit", category: "Legal", size: "4.6 MB", uploadedDate: "2024-01-05", uploadedBy: "Legal Team", siteName: "Punggol Northshore BTO", description: "Building and Construction Authority approved building plan and permit." },
  { id: "DOC-008", name: "Jurong East - Electrical Layout DWG", type: "drawing", category: "Electrical", size: "22 MB", uploadedDate: "2024-06-20", uploadedBy: "Electrical Engineer", siteName: "Jurong East Gateway", projectName: "Jurong East Electrical", description: "Electrical layout drawings for retail, office, and residential sections." },
]

export const documentFoldersData: DocumentFolder[] = [
  { id: "FLDR-001", name: "Architectural Drawings", documentCount: 14 },
  { id: "FLDR-002", name: "Legal & Permits", documentCount: 9 },
  { id: "FLDR-003", name: "Contracts & Agreements", documentCount: 18 },
  { id: "FLDR-004", name: "Progress Reports", documentCount: 28 },
  { id: "FLDR-005", name: "Site Photos", documentCount: 210 },
  { id: "FLDR-006", name: "Engineering Drawings", documentCount: 11 },
]
