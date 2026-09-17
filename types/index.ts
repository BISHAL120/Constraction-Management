// ========== Shared Enums ==========

export enum WorkType {
  Construction = "Construction",
  Plumbing = "Plumbing",
  Electrical = "Electrical",
  Interior = "Interior Design",
  Painting = "Painting",
  Landscaping = "Landscaping",
  Roofing = "Roofing",
  HVAC = "HVAC",
}

export enum SiteStatus {
  Planning = "Planning",
  UnderConstruction = "Under Construction",
  Completed = "Completed",
  HandedOver = "Handed Over",
  OnHold = "On Hold",
}

export enum UnitStatus {
  Available = "Available",
  Booked = "Booked",
  Sold = "Sold",
  Rented = "Rented",
  UnderMaintenance = "Under Maintenance",
}

export enum ProjectStatus {
  NotStarted = "Not Started",
  InProgress = "In Progress",
  OnHold = "On Hold",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export enum TaskStatus {
  Todo = "To Do",
  InProgress = "In Progress",
  InReview = "In Review",
  Done = "Done",
}

export enum Priority {
  Low = "Low",
  Medium = "Medium",
  High = "High",
  Urgent = "Urgent",
}

export enum PaymentStatus {
  Pending = "Pending",
  Partial = "Partial",
  Paid = "Paid",
  Overdue = "Overdue",
  Cancelled = "Cancelled",
}

export enum WorkerRole {
  Mason = "Mason",
  Electrician = "Electrician",
  Plumber = "Plumber",
  Painter = "Painter",
  Carpenter = "Carpenter",
  Laborer = "Laborer",
  Supervisor = "Supervisor",
  Engineer = "Engineer",
  Architect = "Architect",
  ProjectManager = "Project Manager",
}

export enum TeamRole {
  TeamLead = "Team Lead",
  Member = "Member",
  Supervisor = "Supervisor",
}

export enum UserRole {
  Owner = "Owner",
  Admin = "Admin",
  SiteManager = "Site Manager",
  TeamLead = "Team Lead",
  Worker = "Worker",
  Accountant = "Accountant",
  Client = "Client",
}
