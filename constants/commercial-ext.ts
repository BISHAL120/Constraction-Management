import type {
  Agent, BookingExt, ClientActivity, ClientMeta, CommTemplate, Lead, MaintenanceRequest,
  Opportunity, PriceHistoryEntry, RentalApplication, UnitExt, Deposit,
} from "@/types/commercial-ext"

export const leadsSeed: Lead[] = [
  { id: "LD-001", name: "Marcus Ong", phone: "+65-91230001", email: "marcus.ong@email.com", source: "website", score: 62, stage: "lead", budget: 700000, interestedUnitId: "UNT-007", notes: "Enquired online about 3-bedders.", createdAt: "2026-11-18" },
  { id: "LD-002", name: "Priya Nair", phone: "+65-91230002", email: "priya.nair@email.com", source: "agent", score: 74, stage: "contacted", budget: 650000, interestedUnitId: "UNT-001", agentId: "AG-001", notes: "First-time buyer, CPF eligible.", createdAt: "2026-11-10" },
  { id: "LD-003", name: "Henry Lau", phone: "+65-91230003", email: "henry.lau@email.com", source: "walk-in", score: 81, stage: "site-visit", budget: 900000, interestedUnitId: "UNT-007", notes: "Visited showflat on Saturday.", createdAt: "2026-11-05" },
  { id: "LD-004", name: "Fatimah Aziz", phone: "+65-91230004", email: "fatimah.a@email.com", source: "referral", score: 88, stage: "negotiation", budget: 1900000, interestedUnitId: "UNT-008", agentId: "AG-002", notes: "Negotiating on retail unit price.", createdAt: "2026-10-28" },
  { id: "LD-005", name: "Jason Teo", phone: "+65-91230005", email: "jason.teo@email.com", source: "website", score: 45, stage: "lead", budget: 5000000, interestedUnitId: "UNT-003", notes: "Penthouse enquiry.", createdAt: "2026-11-20" },
  { id: "LD-006", name: "Koh Jia Sheng", phone: "+65-91234001", email: "jiasheng.koh@email.com", source: "agent", score: 92, stage: "booked", budget: 560000, interestedUnitId: "UNT-002", agentId: "AG-001", notes: "Booked #08-15.", createdAt: "2026-09-12" },
  { id: "LD-007", name: "Angeline Lim", phone: "+65-91234002", email: "angeline.lim@email.com", source: "referral", score: 95, stage: "contracted", budget: 630000, interestedUnitId: "UNT-004", agentId: "AG-003", notes: "SPA signed.", createdAt: "2026-06-01" },
  { id: "LD-008", name: "Muthu Krishnan", phone: "+65-91234003", email: "muthu.k@email.com", source: "walk-in", score: 97, stage: "handover", budget: 490000, interestedUnitId: "UNT-006", agentId: "AG-002", notes: "Key collection done.", createdAt: "2026-03-14" },
]

export const agentsSeed: Agent[] = [
  { id: "AG-001", name: "Rachel Tan", phone: "+65-98110001", email: "rachel@primeagency.sg", agency: "Prime Realty", commissionRate: 1.5, status: "active" },
  { id: "AG-002", name: "Samuel Goh", phone: "+65-98110002", email: "samuel@urbanhomes.sg", agency: "Urban Homes", commissionRate: 2, status: "active" },
  { id: "AG-003", name: "Nadia Rahman", phone: "+65-98110003", email: "nadia@propcentral.sg", agency: "PropCentral", commissionRate: 1.25, status: "active" },
  { id: "AG-004", name: "Vincent Yap", phone: "+65-98110004", email: "vincent@skyline.sg", agency: "Skyline Brokers", commissionRate: 1.75, status: "inactive" },
]

export const bookingExtSeed: BookingExt[] = [
  { id: "BKG-001", unitId: "UNT-002", agentId: "AG-001", stage: "payment", discount: 0, reservationFee: 5000 },
  { id: "BKG-002", unitId: "UNT-004", agentId: "AG-003", stage: "payment", discount: 8000, reservationFee: 5000, commissionPaid: true },
  { id: "BKG-003", unitId: "UNT-006", agentId: "AG-002", stage: "payment", discount: 0, reservationFee: 5000, commissionPaid: true },
  { id: "BKG-004", unitId: "UNT-009", agentId: "AG-001", stage: "agreement", discount: 0, reservationFee: 5000 },
]

export const unitExtSeed: UnitExt[] = [
  { id: "UNT-001", building: "Block A", finishes: "Vinyl flooring, laminated kitchen counters, ceramic wall tiles", tenure: "99-year leasehold", completionYear: 2027, amenities: ["Pool", "Gym", "BBQ pit", "Playground"], photos: ["Living room", "Kitchen", "Balcony"], tourUrl: "" },
  { id: "UNT-003", building: "Tower 1", finishes: "Italian marble, smart-home system, private plunge pool", tenure: "Freehold", completionYear: 2028, amenities: ["Sky lounge", "Concierge", "Marina deck"], photos: ["Pool deck", "Master suite"], tourUrl: "https://example.com/tour/penthouse" },
]

export const priceHistorySeed: PriceHistoryEntry[] = [
  { id: "PH-001", unitId: "UNT-001", date: "2026-01-10", price: 665000, note: "Launch price" },
  { id: "PH-002", unitId: "UNT-001", date: "2026-07-01", price: 688000, note: "Phase 2 release" },
  { id: "PH-003", unitId: "UNT-003", date: "2026-02-01", price: 4950000, note: "Launch price" },
  { id: "PH-004", unitId: "UNT-003", date: "2026-09-15", price: 5200000, note: "Market adjustment" },
]

export const maintenanceSeed: MaintenanceRequest[] = [
  { id: "MR-001", unitName: "Tampines GreenTerrace - #12-06", unitId: "UNT-005", tenantId: "TNT-001", source: "tenant", title: "Air-con not cooling", description: "Master bedroom unit drips water.", priority: "high", status: "assigned", reportedBy: "Ng Wei Liang", assignedTo: "CoolAir Services", createdAt: "2026-11-20" },
  { id: "MR-002", unitName: "One Raffles Place - #22-04 Office", unitId: "UNT-010", tenantId: "TNT-002", source: "tenant", title: "Meeting room lighting", description: "Two ceiling panels flicker.", priority: "low", status: "open", reportedBy: "TechCorp Solutions Pte Ltd", createdAt: "2026-11-22" },
  { id: "MR-003", unitName: "Punggol Northshore - #04-22", unitId: "UNT-001", source: "facility", title: "Defect: bathroom tile hairline crack", description: "Spotted at pre-handover inspection.", priority: "medium", status: "in-progress", reportedBy: "Facility team", assignedTo: "Tiling crew B", createdAt: "2026-11-15" },
]

export const clientMetaSeed: ClientMeta[] = [
  { id: "CLT-001", type: "b2b", tags: ["Key account", "Government"], owner: "Priya Sharma", nps: 9 },
  { id: "CLT-002", type: "b2b", tags: ["Developer"], owner: "Alex Developer", nps: 8 },
  { id: "CLT-003", type: "investor", tags: ["Repeat client"], owner: "Priya Sharma", nps: 7 },
]

export const activitySeed: ClientActivity[] = [
  { id: "ACT-001", clientId: "CLT-001", kind: "call", title: "Quarterly progress call", notes: "Discussed Northshore handover timeline.", date: "2026-11-12", followUpDate: "2026-11-25", followUpDone: false },
  { id: "ACT-002", clientId: "CLT-001", kind: "meeting", title: "Contracts review", notes: "Reviewed variation orders with contracts officer.", date: "2026-11-02", followUpDate: "2026-11-20", followUpDone: false },
  { id: "ACT-003", clientId: "CLT-002", kind: "email", title: "Sent revised proposal", notes: "Proposal v2 for Phase 3.", date: "2026-11-18", channel: "email" },
]

export const opportunitySeed: Opportunity[] = [
  { id: "OPP-001", clientId: "CLT-001", title: "Toa Payoh BTO Phase 3", value: 14500000, stage: "proposal", closeDate: "2027-02-28", owner: "Priya Sharma" },
  { id: "OPP-002", clientId: "CLT-002", title: "Bukit Timah mixed-use tower", value: 32000000, stage: "negotiation", closeDate: "2027-01-31", owner: "Alex Developer" },
  { id: "OPP-003", clientId: "CLT-001", title: "Maintenance framework renewal", value: 2400000, stage: "prospecting", closeDate: "2027-04-30", owner: "Priya Sharma" },
  { id: "OPP-004", clientId: "CLT-003", title: "Fit-out package", value: 850000, stage: "won", closeDate: "2026-10-30", owner: "Priya Sharma" },
]

export const templateSeed: CommTemplate[] = [
  { id: "TPL-001", name: "Payment reminder", channel: "email", subject: "Payment reminder", body: "Dear {{name}}, this is a friendly reminder that a payment is due. Please contact us if you have questions." },
  { id: "TPL-002", name: "Site visit invitation", channel: "email", subject: "Join us for a site visit", body: "Hi {{name}}, we would love to host you for a site visit this weekend." },
  { id: "TPL-003", name: "WhatsApp check-in", channel: "whatsapp", subject: "", body: "Hi {{name}}, just checking in on your project. Any updates you need from us?" },
  { id: "TPL-004", name: "SMS appointment", channel: "sms", subject: "", body: "Hi {{name}}, your appointment is confirmed. Reply YES to confirm." },
]

export const applicationSeed: RentalApplication[] = [
  { id: "APP-001", applicantName: "Liu Mei", phone: "+65-91236001", email: "liu.mei@email.com", unitId: "UNT-001", unitName: "Punggol Northshore - #04-22", siteName: "Punggol Northshore BTO", monthlyRent: 3200, monthlyIncome: 9800, stage: "screening", creditCheck: "pending", idVerified: true, createdAt: "2026-11-19" },
  { id: "APP-002", applicantName: "Arjun Mehta", phone: "+65-91236002", email: "arjun.m@email.com", unitId: "UNT-007", unitName: "Woodlands South - #15-03", siteName: "Woodlands South Condo", monthlyRent: 3600, monthlyIncome: 12000, stage: "application", creditCheck: "pending", idVerified: false, createdAt: "2026-11-22" },
]

export const depositSeed: Deposit[] = [
  { id: "TNT-004", status: "partial-refund", deductions: 600, note: "Wall repainting deducted" },
]
