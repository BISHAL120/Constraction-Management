import type {
  Allocation,
  ArchivedEntity,
  AttendanceRecord,
  ChangeOrder,
  DiaryEntry,
  Incident,
  LeaveRequest,
  Rfi,
  Risk,
  SitePhoto,
  TaskComment,
  TaskMeta,
} from "@/types/core-ext"

export const diarySeed: DiaryEntry[] = [
  { id: "DIA-001", siteId: "SITE-001", date: "2025-03-28", weather: "Sunny", tempC: 32, headcount: 41, workDone: "Block A level 8 slab pour completed. Rebar fixing continues at Block E.", delays: "", author: "Tan Wei Ming" },
  { id: "DIA-002", siteId: "SITE-001", date: "2025-03-27", weather: "Rain", tempC: 27, headcount: 36, workDone: "Formwork striking at Block B. Indoor MEP sleeve checks.", delays: "Afternoon rain halted external works for 3 hours.", author: "Goh Kok Seng" },
  { id: "DIA-003", siteId: "SITE-001", date: "2025-03-26", weather: "Cloudy", tempC: 30, headcount: 40, workDone: "Rebar delivery received and tagged. Scaffolding inspection for Block D.", delays: "Steel delivery arrived 2 hours late.", author: "Tan Wei Ming" },
  { id: "DIA-004", siteId: "SITE-002", date: "2025-03-28", weather: "Hazy", tempC: 31, headcount: 28, workDone: "Cable tray installation floors 5 to 8. Transformer room prepared.", delays: "", author: "Ong Soon Heng" },
  { id: "DIA-005", siteId: "SITE-002", date: "2025-03-27", weather: "Sunny", tempC: 33, headcount: 30, workDone: "Conduit routing floors 9 to 12. Safety toolbox talk held.", delays: "", author: "Ong Soon Heng" },
]

export const photoSeed: SitePhoto[] = [
  { id: "PH-001", siteId: "SITE-001", date: "2025-03-28", caption: "Block A level 8 slab after pour", area: "Block A", tone: 0, author: "Tan Wei Ming" },
  { id: "PH-002", siteId: "SITE-001", date: "2025-03-20", caption: "Rebar mesh at Block F ground slab", area: "Block F", tone: 1, author: "Fahmi Bin Hassan" },
  { id: "PH-003", siteId: "SITE-001", date: "2025-03-10", caption: "Tower crane erected at Block E", area: "Block E", tone: 2, author: "Goh Kok Seng" },
  { id: "PH-004", siteId: "SITE-001", date: "2025-02-18", caption: "Foundation piling complete", area: "Block G", tone: 3, author: "Tan Wei Ming" },
  { id: "PH-005", siteId: "SITE-002", date: "2025-03-25", caption: "Cable tray routing, floor 6", area: "Office tower", tone: 4, author: "Ong Soon Heng" },
  { id: "PH-006", siteId: "SITE-002", date: "2025-03-12", caption: "Transformer room fit-out", area: "Basement 2", tone: 5, author: "Ong Soon Heng" },
]

export const incidentSeed: Incident[] = [
  { id: "INC-001", siteId: "SITE-001", date: "2025-03-19", type: "Near miss", severity: "Medium", title: "Falling object near Block D scaffold", description: "A coupler fell from level 3 into the exclusion zone. Nobody was hurt.", reportedBy: "Goh Kok Seng", status: "Closed", correctiveAction: "Toe boards inspected and tool lanyards made mandatory." },
  { id: "INC-002", siteId: "SITE-001", date: "2025-03-26", type: "First aid", severity: "Low", title: "Minor hand laceration", description: "Worker cut a hand on rebar offcuts. First aid applied on site.", reportedBy: "Tan Wei Ming", status: "Investigating", correctiveAction: "Gloves re-issued, offcut bins added." },
  { id: "INC-003", siteId: "SITE-002", date: "2025-03-22", type: "Unsafe act", severity: "Low", title: "Missing harness on open edge", description: "Worker observed at open edge without harness. Stopped and re-briefed.", reportedBy: "Safety Officer", status: "Open", correctiveAction: "" },
]

export const changeOrderSeed: ChangeOrder[] = [
  { id: "CO-001", projectId: "PRJ-001", title: "Block C stairwell redesign", description: "HDB approved revision to the stairwell layout requiring extra reinforcement.", requestedBy: "Architect", date: "2025-03-10", priceImpact: 85000, scheduleImpactDays: 6, status: "Approved", decidedBy: "Project Manager", decidedAt: "2025-03-12" },
  { id: "CO-002", projectId: "PRJ-001", title: "Additional piling at Block G", description: "Soil investigation found weaker soil, requiring 12 extra piles.", requestedBy: "Tan Wei Ming", date: "2025-03-22", priceImpact: 142000, scheduleImpactDays: 10, status: "Submitted" },
  { id: "CO-003", projectId: "PRJ-002", title: "Upgrade to low-flow fixtures", description: "Client asked for water-efficient fixtures in all units.", requestedBy: "Client", date: "2025-03-18", priceImpact: 38000, scheduleImpactDays: 0, status: "Rejected", decidedBy: "Project Manager", decidedAt: "2025-03-20" },
]

export const rfiSeed: Rfi[] = [
  { id: "RFI-001", projectId: "PRJ-001", subject: "Rebar spacing at transfer beam", question: "Drawing S-204 and the spec disagree on rebar spacing at the transfer beam. Which governs?", raisedBy: "Tan Wei Ming", assignedTo: "Structural Engineer", date: "2025-03-21", dueDate: "2025-03-28", status: "Answered", answer: "Drawing S-204 governs, 150mm c/c. Spec to be updated." },
  { id: "RFI-002", projectId: "PRJ-002", subject: "Riser sleeve locations", question: "Please confirm riser sleeve positions for Block C units 1-96.", raisedBy: "Mohamed Ali", assignedTo: "MEP Coordinator", date: "2025-03-25", dueDate: "2025-04-02", status: "Open" },
  { id: "RFI-003", projectId: "PRJ-003", subject: "Transformer room ventilation", question: "Clarify ventilation rating for the transformer room.", raisedBy: "Ong Soon Heng", assignedTo: "Electrical Engineer", date: "2025-03-26", dueDate: "2025-04-05", status: "Open" },
]

export const riskSeed: Risk[] = [
  { id: "RSK-001", projectId: "PRJ-001", title: "Steel supply delays", description: "Port congestion may delay rebar deliveries.", probability: 4, impact: 4, owner: "Project Manager", mitigation: "Order buffer stock and qualify a second supplier.", status: "Mitigating" },
  { id: "RSK-002", projectId: "PRJ-001", title: "Heavy rain season", description: "Monsoon weeks reduce pouring windows.", probability: 3, impact: 3, owner: "Tan Wei Ming", mitigation: "Schedule pours early, keep covers on site.", status: "Open" },
  { id: "RSK-003", projectId: "PRJ-002", title: "PUB test failure", description: "Pressure test failures would delay handover.", probability: 2, impact: 5, owner: "Mohamed Ali", mitigation: "Pre-test each riser before inspection.", status: "Open" },
]

export const commentSeed: TaskComment[] = [
  { id: "CMT-001", taskId: "PT-001", author: "Tan Wei Ming", text: "Rebar inspection passed. Pour scheduled for Friday morning.", date: "2025-03-30" },
  { id: "CMT-002", taskId: "PT-001", author: "Project Manager", text: "Please confirm concrete delivery slots with the supplier.", date: "2025-03-31" },
]

export const taskMetaSeed: TaskMeta[] = [
  { id: "PT-001", startDate: "2025-03-20", estimateHours: 60, dependsOn: [], subtasks: [
    { id: "st1", title: "Rebar inspection", done: true },
    { id: "st2", title: "Formwork check", done: true },
    { id: "st3", title: "Concrete pour", done: false },
    { id: "st4", title: "Curing log", done: false },
  ] },
  { id: "PT-002", startDate: "2025-03-22", estimateHours: 40, dependsOn: ["PT-001"], subtasks: [] },
  { id: "PT-003", startDate: "2025-04-01", estimateHours: 16, dependsOn: ["PT-002"], subtasks: [] },
  { id: "PT-007", startDate: "2025-03-28", estimateHours: 24, dependsOn: ["PT-006"], subtasks: [] },
]

export const archivedSeed: ArchivedEntity[] = []

export const allocationSeed: Allocation[] = []

function hash(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const ATT_WORKERS = ["WRK-001", "WRK-002", "WRK-003", "WRK-004", "WRK-005", "WRK-006", "WRK-007", "WRK-008"]

function buildAttendance(): AttendanceRecord[] {
  const out: AttendanceRecord[] = []
  let n = 0
  ATT_WORKERS.forEach((workerId, wi) => {
    for (let day = 1; day <= 31; day++) {
      const d = new Date(Date.UTC(2025, 2, day))
      const dow = d.getUTCDay()
      if (dow === 0) continue
      n++
      const r = hash(wi * 100 + day)
      const date = `2025-03-${String(day).padStart(2, "0")}`
      const id = `ATT-${String(n).padStart(4, "0")}`
      if (r < 0.06) out.push({ id, workerId, date, status: "absent", overtimeHours: 0 })
      else if (r < 0.1) out.push({ id, workerId, date, status: "leave", overtimeHours: 0 })
      else if (r < 0.15) out.push({ id, workerId, date, status: "half", clockIn: "08:00", clockOut: "12:30", overtimeHours: 0 })
      else {
        const ot = r > 0.85 ? 2 : r > 0.75 ? 1 : 0
        out.push({ id, workerId, date, status: "present", clockIn: "07:55", clockOut: ot ? `${17 + ot}:05` : "17:02", overtimeHours: ot })
      }
    }
  })
  return out
}

export const attendanceSeed: AttendanceRecord[] = buildAttendance()

export const leaveSeed: LeaveRequest[] = [
  { id: "LV-001", workerId: "WRK-003", type: "Annual", startDate: "2025-04-14", endDate: "2025-04-16", days: 3, reason: "Family event", status: "Pending" },
  { id: "LV-002", workerId: "WRK-005", type: "Sick", startDate: "2025-03-18", endDate: "2025-03-19", days: 2, reason: "Medical certificate attached", status: "Approved", decidedBy: "Site Manager" },
  { id: "LV-003", workerId: "WRK-007", type: "Emergency", startDate: "2025-04-02", endDate: "2025-04-02", days: 1, reason: "Family emergency", status: "Pending" },
]
