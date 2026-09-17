import { Priority } from "@/types"
import { ProjectTaskStatus } from "@/types/projects"
import type { ProjectTask } from "@/types/projects"

export const projectTasksData: ProjectTask[] = [
  // PRJ-001: Punggol Northshore Structure (7 tasks)
  { id: "PT-001", projectId: "PRJ-001", title: "Pour foundation for Block E", description: "Complete concrete pouring for Block E foundation including reinforcement inspection.", status: ProjectTaskStatus.InProgress, priority: Priority.Urgent, assignedTo: "Tan Wei Ming", assignedToId: "WRK-001", createdDate: "2025-03-20", dueDate: "2025-04-05" },
  { id: "PT-002", projectId: "PRJ-001", title: "Rebar installation Block F ground floor", description: "Install and secure rebar mesh for Block F ground floor slab.", status: ProjectTaskStatus.InProgress, priority: Priority.High, assignedTo: "Fahmi Bin Hassan", assignedToId: "WRK-008", createdDate: "2025-03-22", dueDate: "2025-04-10" },
  { id: "PT-003", projectId: "PRJ-001", title: "BCA inspection for Block C frame", description: "Schedule and facilitate BCA structural inspection for Block C completed frame.", status: ProjectTaskStatus.Issued, priority: Priority.High, assignedTo: "Tan Wei Ming", assignedToId: "WRK-001", createdDate: "2025-03-25", dueDate: "2025-04-15" },
  { id: "PT-004", projectId: "PRJ-001", title: "Concrete quality test results review", description: "Review 7-day and 28-day cube test results from latest pours.", status: ProjectTaskStatus.Completed, priority: Priority.Medium, assignedTo: "Goh Kok Seng", assignedToId: "WRK-005", createdDate: "2025-03-15", dueDate: "2025-03-30", completedDate: "2025-03-29" },
  { id: "PT-005", projectId: "PRJ-001", title: "Scaffolding inspection Block D", description: "Inspect and certify scaffolding before concrete pour on Block D.", status: ProjectTaskStatus.Cancelled, priority: Priority.Medium, assignedTo: "Safety Officer", assignedToId: "", createdDate: "2025-03-18", dueDate: "2025-03-25" },

  // PRJ-002: Punggol Northshore Plumbing (3 tasks)
  { id: "PT-006", projectId: "PRJ-002", title: "Install riser pipes Block C", description: "Install main water supply riser pipes for Block C units 1-96.", status: ProjectTaskStatus.InProgress, priority: Priority.High, assignedTo: "Mohamed Ali", assignedToId: "WRK-003", createdDate: "2025-03-24", dueDate: "2025-04-12" },
  { id: "PT-007", projectId: "PRJ-002", title: "PUB pressure test preparation", description: "Prepare all riser connections for PUB pressure testing.", status: ProjectTaskStatus.Issued, priority: Priority.Urgent, assignedTo: "Mohamed Ali", assignedToId: "WRK-003", createdDate: "2025-03-28", dueDate: "2025-04-08" },
  { id: "PT-008", projectId: "PRJ-002", title: "Drainage pipe connection Block A", description: "Connect unit drainage pipes to main stack for Block A units.", status: ProjectTaskStatus.Completed, priority: Priority.Medium, assignedTo: "Plumber Wong", assignedToId: "", createdDate: "2025-03-10", dueDate: "2025-03-28", completedDate: "2025-03-27" },

  // PRJ-003: Jurong East Electrical (3 tasks)
  { id: "PT-009", projectId: "PRJ-003", title: "Transformer installation", description: "Coordinate and install main transformer for office tower.", status: ProjectTaskStatus.InProgress, priority: Priority.High, assignedTo: "Ong Soon Heng", assignedToId: "WRK-006", createdDate: "2025-03-21", dueDate: "2025-04-18" },
  { id: "PT-010", projectId: "PRJ-003", title: "Office tower cable routing", description: "Complete cable tray and conduit routing for floors 5-15.", status: ProjectTaskStatus.Issued, priority: Priority.Medium, assignedTo: "Ong Soon Heng", assignedToId: "WRK-006", createdDate: "2025-03-26", dueDate: "2025-04-20" },
  { id: "PT-011", projectId: "PRJ-003", title: "BMS integration testing", description: "Test building management system integration with smart lighting.", status: ProjectTaskStatus.Issued, priority: Priority.Low, assignedTo: "Tech Team", assignedToId: "", createdDate: "2025-03-28", dueDate: "2025-05-01" },

  // PRJ-004: Tampines GreenTerrace Electrical (2 tasks)
  { id: "PT-012", projectId: "PRJ-004", title: "Final SP Services inspection", description: "Coordinate final SP Services inspection for tower A and B.", status: ProjectTaskStatus.InProgress, priority: Priority.Urgent, assignedTo: "Lim Hui Ling", assignedToId: "WRK-002", createdDate: "2025-03-27", dueDate: "2025-04-02" },
  { id: "PT-013", projectId: "PRJ-004", title: "Common area lighting calibration", description: "Calibrate motion sensor lighting in all common areas.", status: ProjectTaskStatus.Completed, priority: Priority.Low, assignedTo: "Lim Hui Ling", assignedToId: "WRK-002", createdDate: "2025-03-15", dueDate: "2025-03-29", completedDate: "2025-03-28" },

  // PRJ-005: Bukit Timah Villa Interiors (2 tasks)
  { id: "PT-014", projectId: "PRJ-005", title: "Italian marble sample selection", description: "Client to select final Bianco Carrara marble grade from samples.", status: ProjectTaskStatus.Issued, priority: Priority.High, assignedTo: "Chen Wei Lin", assignedToId: "WRK-004", createdDate: "2025-03-25", dueDate: "2025-04-10" },
  { id: "PT-015", projectId: "PRJ-005", title: "Show villa design finalisation", description: "Finalise all interior design drawings for show villa.", status: ProjectTaskStatus.Completed, priority: Priority.Medium, assignedTo: "Chen Wei Lin", assignedToId: "WRK-004", createdDate: "2025-03-01", dueDate: "2025-03-31", completedDate: "2025-03-30" },

  // PRJ-006: Woodlands South Construction (2 tasks)
  { id: "PT-016", projectId: "PRJ-006", title: "Floor 9 slab preparation", description: "Prepare formwork and rebar for Floor 9 slab pour.", status: ProjectTaskStatus.InProgress, priority: Priority.High, assignedTo: "Goh Kok Seng", assignedToId: "WRK-005", createdDate: "2025-03-26", dueDate: "2025-04-09" },
  { id: "PT-017", projectId: "PRJ-006", title: "Noise barrier installation", description: "Install noise barriers along Woodlands Drive 62 boundary.", status: ProjectTaskStatus.Issued, priority: Priority.Medium, assignedTo: "Site Team", assignedToId: "", createdDate: "2025-03-28", dueDate: "2025-04-15" },

  // PRJ-007: Woodlands Landscape & Garden (1 task)
  { id: "PT-018", projectId: "PRJ-007", title: "Landscape design concept submission", description: "Prepare and submit landscape design concept for client approval.", status: ProjectTaskStatus.Issued, priority: Priority.Medium, assignedTo: "Design Team", assignedToId: "", createdDate: "2025-03-20", dueDate: "2025-05-01" },

  // PRJ-008: Raffles Place Office Interiors (2 tasks)
  { id: "PT-019", projectId: "PRJ-008", title: "Defects liability inspection", description: "Conduct final defects liability inspection for all 35 storeys.", status: ProjectTaskStatus.Completed, priority: Priority.Medium, assignedTo: "Chen Wei Lin", assignedToId: "WRK-004", createdDate: "2025-01-15", dueDate: "2025-02-28", completedDate: "2025-02-25" },
  { id: "PT-020", projectId: "PRJ-008", title: "Green Mark documentation handover", description: "Compile and hand over BCA Green Mark Gold documentation.", status: ProjectTaskStatus.Completed, priority: Priority.Low, assignedTo: "Admin Team", assignedToId: "", createdDate: "2024-12-01", dueDate: "2025-01-15", completedDate: "2025-01-10" },
]
