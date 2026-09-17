# Project Overview — Real Estate Management System

## 1. Project Description

A comprehensive **Real Estate & Construction Management** front-end application built for the Singapore market. The software serves real estate developers, property owners, and facility managers to track construction projects across multiple sites, manage flat/building rentals, handle worker teams, and run the full lifecycle from planning → construction → handover → rental/sales.

**Target Users:** Singapore-based real estate developers, HDB contractors, condominium developers, luxury property builders, and rental property managers.

**17 Modules total** — see section 2 for full breakdown of each module's features, functionality, and goals.

---

## 2. Module Breakdown — Features, Functionality & Goals

### 2.1 Dashboard (`/dashboard`)
**Goal:** Provide an executive overview of the entire business operation at a glance.
- **Feature: Overview Stats** — 4 stat cards showing Total Sites, Active Projects, Total Workers, Monthly Revenue (SGD) with trend indicators
- **Feature: Charts** — Revenue vs Expenses bar chart (7-month view) and Project Progress bar chart
- **Feature: Recent Activity** — Timeline feed showing latest site/project/worker/payment activity
- **Feature: Upcoming Tasks** — Cards showing deadlines with priority badges (urgent/high/medium/low)
- **Feature: Quick Actions** — Grid of shortcut buttons (Add Site, New Project, Add Worker, Order Material, Record Expense, Generate Report)
- **Data:** 7 months of chart data, 6 recent activities, 5 upcoming tasks

### 2.2 Sites (`/sites`, `/sites/[siteId]`)
**Goal:** Track all construction locations/sites as the core hierarchy anchor — one site can host multiple projects.
- **Feature: Site List** — Filterable grid of site cards with search, status filter (All/Under Construction/Planning/Completed/On Hold)
- **Feature: Site Card** — Name, address, status badge, progress bar, project count, worker count
- **Feature: Site Detail** — Header with name/status/address/description, stats row (Total Projects, Total Workers, Total Budget, Start Date), progress bar, budget utilisation bar
- **Feature: Project Cards on Site** — Each project shown as a card with image area, title, work-type badge, short description, worker avatar stack, start date, budget, progress bar, status badge — links to project detail
- **Data:** 8 sites across Singapore (Punggol, Jurong East, Tampines, Bukit Timah, Woodlands, Raffles Place, Sengkeng, Tanjong Pagar), each linked to 0-2 projects

### 2.3 Projects (`/projects`, `/projects/[projectId]`, `/projects/new`, `/projects/[projectId]/edit`, `/projects/[projectId]/tasks`)
**Goal:** Manage work-type projects (construction, plumbing, electrical, interior, landscaping, etc.) that belong to a site. Multiple projects of different work types can run simultaneously on one site.
- **Feature: Project List** — Filterable grid with work-type dropdown select and search. Action menu (3-dot) on each card with View Details, Edit, Quick Edit options
- **Feature: Project Card** — Name, site, work-type badge, status badge, progress bar, budget, dates, action dropdown menu
- **Feature: Quick Edit** — Modal dialog to quickly update project name, status, and progress from the list view
- **Feature: Create New Project** — `/projects/new` page with full form (name, work type, status, site name, location, budget, description, dates). Auto-generates PRJ-XXX ID, redirects to detail page
- **Feature: Edit Project** — `/projects/[projectId]/edit` page with pre-populated form. Updates all project fields in-memory
- **Feature: Project Detail** — Header with badges, location, description; stats row (Budget, Spent, Start Date, Team Size); Progress + Budget Utilisation bars; Client Expectations section; Client card with link to client profile; **Status dropdown** to change project status (with "Mark Complete" button that sets status to Completed and progress to 100%); **Task List** section showing first 6 tasks with "View All" link to kanban board; **Worker Assignment** section with add/remove workers via dropdown; Team Members grid linking to workers; Activity Logs feed; Milestones Timeline
- **Feature: Status Management** — Select dropdown in detail page header allows changing project status. "Mark Complete" button sets status to Completed and progress to 100%. Quick Edit dialog also allows status/progress changes
- **Feature: Worker Assignment** — On project detail page, shows assigned workers with remove button. "Add Worker" dropdown lets you assign unassigned workers from the directory
- **Feature: Project Tasks** — Each project can have tasks with title, description, priority, assignee, due date. Tasks tracked via `ProjectTask` type with statuses: Issued, In Progress, Completed, Cancelled
- **Feature: Task Kanban Board** — `/projects/[projectId]/tasks` page with 4-column kanban: Issued, In Progress, Completed, Cancelled. Drag and drop tasks between columns using native HTML5 DnD. "Add Task" button opens dialog with title, description, priority, assignee, due date fields
- **Feature: Activity Logs** — Chronological entries with type-specific styling, each with title, description, date, user
- **Cross-linking:** Workers (by workerIds), Client (by clientId), Team (by teamId), Site (by siteId), Tasks (by projectId)
- **Data:** 8 projects across 6 sites, linked to 8 workers and 5 clients, 20 project tasks across all projects

### 2.4 Team (`/team`, `/team/[teamId]`)
**Goal:** Create and manage mini teams assigned to specific projects/sites. Teams have a specialisation (work type) and can be reassigned.
- **Feature: Team List** — Filterable grid by work-type (Construction/Plumbing/Electrical/Interior/Landscaping)
- **Feature: Team Card** — Name, site, work-type badge, status badge (active/idle/completed), lead name, member avatars (stacked), member count, completed projects count, avg performance rating
- **Feature: Team Detail** — Header with badges; Stats row (Total Members, Projects Completed, Avg Performance, Avg Tenure); Team Lead card with avatar, phone, email, rating linking to worker profile; Specialty & Capabilities section (specialty description + skill tags); Current Project card with progress bar, budget, dates linking to project detail; All Members grid with avatar/role/skills/join date/performance linking to workers; Completed Projects list; Upcoming Assignments list; Activity Logs feed (progress/issue/milestone/change/training)
- **Data:** 7 teams, each with 2-5 members, linked to workers and projects

### 2.5 Workers (`/workers`, `/workers/[workerId]`)
**Goal:** Full worker lifecycle management — profiles, skills, attendance, payroll, work history, certifications, documents.
- **Feature: Worker List** — Searchable table with role filter (all worker roles) showing name, role, site, team, daily wage, status
- **Feature: Worker Detail (Profile)** — Large avatar header with name, role, status, phone, email, join date; Stats row (Daily Wage, Rating, Experience, Team); Skills tags; Current Assignment (site, project, team); **Work History** — past projects with role, dates, performance rating; Attendance history (monthly with progress bars); **Certifications** — cert name, issuer, issue/expiry dates, status badges (active/expired/pending); **Documents** — file list with type, date, verification status (verified/pending/expired) with icons
- **Feature: Payroll Table** — Monthly payroll records with work days, daily wage, total pay, payment status
- **Data:** 8 workers with 3 months of attendance, 2-3 work history entries, 2-4 documents, 1-3 certifications each

### 2.6 Materials (`/materials`, `/materials/inventory`, `/materials/vendors`, `/materials/orders`)
**Goal:** Track construction materials inventory, vendor suppliers, and purchase orders across all sites.
- **Feature: Material Dashboard** — Stat cards (Total Items, Low Stock Items, Active Vendors, Inventory Value)
- **Feature: Inventory Table** — Material name, category, stock level with unit, unit price (SGD), site location, last restocked date, stock alert badge (In Stock/Low Stock/Out of Stock)
- **Feature: Stock Alert Badge** — Color-coded badge based on stock vs minimum threshold
- **Feature: Vendor Table** — Material suppliers with contact info, categories, rating, active/inactive status
- **Feature: Purchase Orders Table** — PO tracking with vendor, material, quantity, total, site, order/delivery dates, status (pending/approved/delivered/cancelled)
- **Data:** 10 materials across 5 categories, 7 vendors, 5 purchase orders

### 2.7 Budget & Financials (`/budget`, `/budget/expenses`, `/budget/billing`, `/budget/profit-loss`)
**Goal:** Financial management — track budgets, expenses, client billing, and profitability per site/project.
- **Feature: Budget Overview** — Stat cards (Total Budget, Total Spent, Billed, Collected)
- **Feature: Expense Chart** — Donut/pie chart showing expense breakdown by category (Labour, Materials, Equipment, Subcontractor, Utilities)
- **Feature: Expense List** — Filterable table by category, showing date, category, description, site, amount
- **Feature: Billing Table** — Invoice records with client name, site, amount, issue/due dates, payment status (Paid/Partial/Pending/Overdue)
- **Feature: Profit & Loss Card** — Monthly P&L with revenue, expenses, profit, margin percentage with progress bars
- **Feature: Budget Allocation by Site** — Progress bars showing budget utilisation per site with spent vs budget
- **Data:** 10 expenses, 5 invoices, 7-month P&L data, 8 site budget allocations

### 2.8 Properties (`/properties`, `/properties/[unitId]`)
**Goal:** Post-construction unit/property management — convert completed sites into manageable assets.
- **Feature: Property List** — Filterable grid by unit status (All/Available/Booked/Sold/Rented)
- **Feature: Property Card** — Unit name, site, status badge, specs grid (bedrooms, bathrooms, size sq ft, facing), price, current occupant
- **Feature: Unit Detail** — Header with name, status, site, floor; Stats row (Bedrooms, Bathrooms, Size, Facing); Pricing section; Assignment section (buyer or tenant info)
- **Data:** 10 units across HDB flats, EC units, condos, penthouses, retail, and office spaces

### 2.9 Sales (`/sales`, `/sales/bookings`, `/sales/installments`)
**Goal:** Sales module for developers selling flats/units — bookings, payment plans, and collections.
- **Feature: Sales Overview** — Stat cards (Active Bookings, Completed, Total Value, Down Payments)
- **Feature: Booking List** — Table with buyer name, unit, site, total price, down payment, booking date, status (active/completed/cancelled)
- **Feature: Booking Card** — Buyer info summary with phone, email, booking date, financial summary
- **Feature: Installment Plan Table** — Installment schedule with number, due date, amount, paid date, payment status
- **Data:** 5 bookings with 10 installment records, CPF/bank loan references

### 2.10 Rentals (`/rentals`, `/rentals/[tenantId]`)
**Goal:** Rental property management — tenant profiles, lease agreements, rent collection.
- **Feature: Rental Overview** — Stat cards (Total Tenants, Active Tenants, Monthly Revenue, Pending/Overdue)
- **Feature: Tenant List** — Searchable tenant directory with avatar, name, unit, monthly rent, lease end, status badge (active/expiring/terminated)
- **Feature: Tenant Detail** — Header with contact info; Stats row (Monthly Rent, Security Deposit, Lease Start, Lease End); Lease details card with terms; Rent collection table
- **Feature: Lease Details** — Agreement display with dates, rent, deposit, terms
- **Feature: Rent Collection Table** — Month, amount, due/paid dates, payment status
- **Data:** 5 tenants, 3 lease agreements, 7 rent payment records

### 2.11 Vendors (`/vendors`, `/vendors/[vendorId]`, `/vendors/contracts`)
**Goal:** Vendor and subcontractor management — directory, contracts, payments.
- **Feature: Vendor List** — Searchable table with contact info, trade type, rating, project count, status
- **Feature: Vendor Card** — Summary card with rating, phone, email, project count
- **Feature: Vendor Detail** — Header with contact info; Stats row (Rating, Contact, Projects Completed, Total Contracts); Contracts table below
- **Feature: Contracts Table** — Vendor contracts with site, project, value, start/end dates, status (active/completed/terminated)
- **Data:** 6 vendors, 5 contracts, 5 payment records

### 2.12 Documents (`/documents`, `/documents/[documentId]`)
**Goal:** Central document repository for all sites and projects — drawings, permits, contracts, reports, photos.
- **Feature: Document List** — Searchable table with file icon by type (drawing/contract/permit/report/photo), name, type badge, site, size, upload date, uploader
- **Feature: Folder Tree** — Sidebar folder navigation with document counts
- **Feature: Document Detail** — Name, type, site, category, size, upload date, description
- **Data:** 8 documents across 6 folders (Architectural Drawings, Legal & Permits, Contracts, Reports, Photos, Engineering)

### 2.13 Tasks (`/tasks`, `/tasks/approvals`, `/tasks/snags`)
**Goal:** Daily task tracking, approval workflows, and defect/snag management for site teams.
- **Feature: Task Board** — Kanban board with 4 columns (To Do, In Progress, In Review, Done) with task cards
- **Feature: Task Card** — Title, priority badge, description snippet, assignee, due date
- **Feature: Approval List** — Table of approval requests with title, requester, approver, request/response dates, status (pending/approved/rejected)
- **Feature: Snag List** — Defect/issue table with title, site, severity (minor/major/critical), reporter, assignee, date, resolved date, status (open/in-progress/resolved/closed)
- **Data:** 7 tasks, 4 approvals, 4 snags with BCA/quality references

### 2.14 Reports (`/reports`, `/reports/[reportType]`)
**Goal:** Reporting and analytics — generate and view reports across all business dimensions.
- **Feature: Report List** — Grid of report templates with type icon, name, description, last generated date
- **Feature: Report Viewer** — Report title, generated date, summary metrics grid, chart preview
- **Report Types:** Financial Summary, Project Progress, Worker Attendance, Material Inventory, Sales Pipeline, Rental Performance, Budget vs Actual, Worker Productivity
- **Data:** 8 report templates with sample report data

### 2.15 Notifications (`/notifications`)
**Goal:** In-app notification and alert centre.
- **Feature: Notification List** — Filterable feed by type (All/Unread/Tasks/Payments/Approvals/Alerts)
- **Feature: Notification Item** — Type icon with color, title, message, timestamp, unread indicator (left border accent)
- **Data:** 7 notifications covering task assignments, payments, approvals, stock alerts, milestones

### 2.16 Organization (`/organization`, `/organization/users`, `/organization/settings`)
**Goal:** Company profile, user management with RBAC, and application settings.
- **Feature: Company Profile** — Logo, name, UEN, address, phone, email, website, established year, employee count
- **Feature: User List** — Table with avatar, name, email, role badge (Owner/Admin/SiteManager/TeamLead/Worker/Accountant/Client), department, last active, status
- **Feature: Role Badge** — Color-coded RBAC badge for all user roles
- **Feature: Settings Form** — Preference toggles for email notifications, SMS alerts, weekly reports, dark mode default
- **Data:** 1 Singapore-registered company (UEN format), 7 users with diverse roles

### 2.17 Clients (`/clients/[clientId]`)
**Goal:** Client relationship management — track client profiles, contact persons, project history, documents, and interaction logs.
- **Feature: Client Card** — Shown inside Project Detail page. Displays avatar, name, company, email, phone, project count, status badge — links to full profile
- **Feature: Client Profile** — Header with avatar, name, company, UEN, status badge; Stats row (Total Projects, Total Spent, Relationship Manager, Client Since); Contact Information section with email, phone, address, website + Key Contacts list; Company Information section (type, industry, UEN, notes); Project History list linking to each project; Documents section (contracts/agreements/invoices) with signed/pending/draft badges; Activity Logs feed (meetings, calls, emails, site visits, milestones)
- **Data:** 5 clients (HDB, Jurong East Gateway, Tampines EC, Bukit Timah Development, Woodlands South Development), each with 2+ contacts, 2+ documents, 2-3 activity logs

---

## 3. Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | 16.2.6 | App Router, SSR/SSG |
| **React** | 19.2.4 | UI framework |
| **TypeScript** | 5.x | Strict mode |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **Shadcn UI** | 4.x (base-maia style) | Component library |
| **@base-ui/react** | 1.6.0 | Underlying UI primitives |
| **Recharts** | 3.8.0 | Charts & graphs |
| **lucide-react** | 1.24.0 | Icons |
| **date-fns** | 4.4.0 | Date formatting |
| **sonner** | 2.0.7 | Toast notifications |
| **class-variance-authority** | 0.7.1 | Component variants |
| **next-themes** | 0.4.6 | Dark/light mode |

**Tooling:**
- **pnpm** — package manager (workspace enabled)
- **Prettier** + **prettier-plugin-tailwindcss** — code formatting
- **ESLint** + **eslint-config-next** — linting
- **Turbopack** — dev server (Next.js built-in)

---

## 4. Architecture Decisions

### 4.1 Route Structure

All app pages live under a route group `(main)`. This isolates the app shell from any future landing/auth pages at root level.

```
app/
├── layout.tsx                   # Root layout: fonts + ThemeProvider
├── page.tsx                     # Redirects to /dashboard
└── (main)/
    ├── layout.tsx               # App shell: SidebarProvider + AppSidebar + SidebarInset
    ├── dashboard/page.tsx
    ├── sites/page.tsx
    ├── sites/[siteId]/page.tsx
    ├── projects/page.tsx
    ├── projects/new/page.tsx           # Create new project
    ├── projects/[projectId]/page.tsx
    ├── projects/[projectId]/edit/page.tsx    # Edit project
    ├── projects/[projectId]/tasks/page.tsx   # Kanban task board
    ├── team/page.tsx
    ├── team/[teamId]/page.tsx
    ├── workers/page.tsx
    ├── workers/[workerId]/page.tsx
    ├── clients/page.tsx
    ├── clients/[clientId]/page.tsx
    └── ... (all other modules)
```

**URLs are flat and clean:** `/dashboard`, `/sites`, `/sites/SITE-001`, `/projects/PRJ-001`.

### 4.2 No API Calls

This is a **front-end-only** prototype. All data comes from mock/constants files. There is no backend, no API calls, no database, no server actions for data persistence. The architecture is designed so that constants can be replaced with API calls without changing the component structure.

### 4.3 Data Flow Pattern

```
constants/{module}.ts  →  app/(main)/{module}/page.tsx  →  features/{module}/{component}.tsx
  (mock data)               (data joining/filtering)          (presentation only)
```

Page components are the only place where data joining happens (e.g., filtering workers by project ID). Feature components are pure presentational — they receive data via props and render UI.

---

## 5. Folder Structure

```
/
├── app/
│   ├── layout.tsx                        # Root layout
│   ├── page.tsx                          # Redirect to /dashboard
│   ├── globals.css                       # Tailwind + shadcn CSS variables
│   └── (main)/
│       ├── layout.tsx                    # App shell with sidebar
│       ├── dashboard/page.tsx
│       ├── sites/page.tsx
│       ├── sites/[siteId]/page.tsx
│       ├── projects/page.tsx
│       ├── projects/[projectId]/page.tsx
│       ├── team/page.tsx
│       ├── team/[teamId]/page.tsx
│       ├── workers/page.tsx
│       ├── workers/[workerId]/page.tsx
│       ├── materials/page.tsx
│       ├── materials/inventory/page.tsx
│       ├── materials/vendors/page.tsx
│       ├── materials/orders/page.tsx
│       ├── budget/page.tsx
│       ├── budget/expenses/page.tsx
│       ├── budget/billing/page.tsx
│       ├── budget/profit-loss/page.tsx
│       ├── properties/page.tsx
│       ├── properties/[unitId]/page.tsx
│       ├── sales/page.tsx
│       ├── sales/bookings/page.tsx
│       ├── sales/installments/page.tsx
│       ├── rentals/page.tsx
│       ├── rentals/[tenantId]/page.tsx
│       ├── vendors/page.tsx
│       ├── vendors/[vendorId]/page.tsx
│       ├── vendors/contracts/page.tsx
│       ├── clients/[clientId]/page.tsx
│       ├── documents/page.tsx
│       ├── documents/[documentId]/page.tsx
│       ├── tasks/page.tsx
│       ├── tasks/approvals/page.tsx
│       ├── tasks/snags/page.tsx
│       ├── reports/page.tsx
│       ├── reports/[reportType]/page.tsx
│       ├── notifications/page.tsx
│       ├── organization/page.tsx
│       ├── organization/users/page.tsx
│       └── organization/settings/page.tsx
│
├── types/                               # TypeScript type definitions
│   ├── index.ts                         # Shared enums (WorkType, SiteStatus, ProjectStatus, etc.)
│   ├── shared.ts                        # Shared interfaces (Address, ContactInfo, Pagination, etc.)
│   ├── dashboard.ts
│   ├── sites.ts
│   ├── projects.ts
│   ├── project-tasks.ts                # Project-specific tasks for kanban boards
│   ├── team.ts
│   ├── workers.ts
│   ├── materials.ts
│   ├── budget.ts
│   ├── properties.ts
│   ├── sales.ts
│   ├── rentals.ts
│   ├── vendors.ts
│   ├── documents.ts
│   ├── tasks.ts
│   ├── reports.ts
│   ├── notifications.ts
│   ├── organization.ts
│   └── clients.ts
│
├── constants/                           # Mock/fake data (acts as "database")
│   ├── index.ts                         # Re-exports all modules
│   ├── dashboard.ts
│   ├── sites.ts
│   ├── projects.ts
│   ├── team.ts
│   ├── workers.ts
│   ├── materials.ts
│   ├── budget.ts
│   ├── properties.ts
│   ├── sales.ts
│   ├── rentals.ts
│   ├── vendors.ts
│   ├── documents.ts
│   ├── tasks.ts
│   ├── reports.ts
│   ├── notifications.ts
│   ├── organization.ts
│   └── clients.ts
│
├── features/                            # Feature components (one folder per module)
│   ├── shared/                          # Shared/reusable components
│   │   ├── page-header.tsx              # Page title + description + action button
│   │   ├── stat-card.tsx                # Metric card with icon, value, trend
│   │   ├── data-table.tsx               # Generic typed table with columns/renders
│   │   ├── search-input.tsx             # Search bar with icon
│   │   ├── filter-bar.tsx               # Horizontal button filter group
│   │   ├── status-badge.tsx             # Colored badge (success/warning/danger/info/neutral)
│   │   ├── empty-state.tsx              # Empty state with icon + message + CTA
│   │   └── loading-skeleton.tsx         # Skeleton loader variants
│   ├── dashboard/
│   ├── sites/
│   ├── projects/
│   ├── team/
│   ├── workers/
│   ├── materials/
│   ├── budget/
│   ├── properties/
│   ├── sales/
│   ├── rentals/
│   ├── vendors/
│   ├── documents/
│   ├── tasks/
│   ├── reports/
│   ├── notifications/
│   ├── organization/
│   └── clients/
│
├── components/
│   ├── app-sidebar.tsx                  # Global sidebar with nav groups
│   ├── theme-provider.tsx               # next-themes wrapper
│   └── ui/                              # 60+ shadcn UI components (auto-generated)
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── sidebar.tsx
│       ├── table.tsx
│       ├── progress.tsx
│       ├── avatar.tsx
│       ├── tabs.tsx
│       └── ... (60+ files)
│
├── hooks/                               # Custom React hooks
│   ├── use-mobile.ts                    # Mobile detection hook (for sidebar)
│   └── use-drag-and-drop.ts             # HTML5 drag & drop for kanban boards
│
├── lib/
│   └── utils.ts                         # cn() utility (clsx + tailwind-merge)
│
└── public/                              # Static assets
```

---

## 6. Coding Standards & Conventions

### 6.1 File Naming
- **Types**: `kebab-case.ts` (e.g., `team.ts`, `site-detail.tsx`)
- **Components**: `kebab-case.tsx` (e.g., `stat-card.tsx`, `project-card.tsx`)
- **Constants**: `kebab-case.ts` (e.g., `sites.ts`, `materials.ts`)
- **Route pages**: `page.tsx` (Next.js convention)
- **Layout files**: `layout.tsx` (Next.js convention)

### 6.2 Component Patterns
- **All interactive components** use `"use client"` directive
- **Presentational components** may be server components where no interactivity is needed
- **Feature components** are default exports named after their file (e.g., `SiteCard`)
- **Shared components** are named exports (e.g., `export function PageHeader`)
- **Component interfaces** are defined inline above the component using `interface` (not `type`)
- **Props are destructured** in the function signature

### 6.3 Import Order
1. React/Next imports
2. Lucide icons (grouped by import)
3. UI components (`@/components/ui/...`)
4. Shared feature components (`@/features/shared/...`)
5. Local/feature components (`./component-name`)
6. Types (`@/types/...`)
7. Constants (`@/constants/...`)

### 6.4 TypeScript Conventions
- **Strict mode** enabled
- **Enums** for fixed value sets (WorkType, SiteStatus, ProjectStatus, PaymentStatus, etc.)
- **Interfaces** for data shapes (extensible), types for unions/utility types
- **No `any`** — use `unknown` or proper generics
- **Generics** where appropriate (e.g., `DataTable<T>`, `TeamDetail<T>`)

### 6.5 Styling
- **Tailwind CSS v4** with CSS variables
- **No custom CSS files** — all styles via Tailwind utility classes
- **Shadcn CSS variables** in `app/globals.css` (oklch color space)
- **Dark mode** via `next-themes` + `.dark` class, toggle with `d` key
- **Color tokens** use shadcn CSS variable names: `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, `border-border`, etc.
- **Spacing**: consistent use of `gap-{n}`, `p-{n}`, `m-{n}` with shadcn radii
- **Border radius**: shadcn theme variables (`--radius-sm`, `--radius-md`, `--radius-lg`)

### 6.6 Component Design Patterns
- **Page composition**: `PageHeader` → stats/filters → data grid/list → detail sections
- **Detail pages**: Header (title + badges) → Stats row (4 `StatCard` grid) → Sections (`space-y-8`)
- **Lists**: Search/Filter bar → Grid/cards or DataTable → Empty state fallback
- **Cards**: Interactive cards use `<Link>` wrapper with `hover:bg-accent/50`
- **Charts**: Recharts wrapped in `ResponsiveContainer` with `rounded-xl border p-4`
- **Tables**: Use `DataTable<T>` generic component with column configs

### 6.7 Currency & Localization
- **Currency**: Singapore Dollars (S$) using `S$` prefix in all template literals
- **Phone numbers**: Singapore format `+65-XXXXXXXX`
- **Addresses**: Singapore districts (Punggol, Jurong East, Tampines, Bukit Timah, Woodlands, Raffles Place, etc.)
- **Regulatory references**: BCA (Building & Construction Authority), PUB (water), SP Services (power), URA (urban planning), NEA (environment)
- **Names**: Multi-racial Singaporean (Chinese, Malay, Indian, Eurasian)
- **Company identifier**: UEN (Unique Entity Number) format

---

## 7. Data Flow & Mock Data Format

### 7.1 Constants Pattern
Each constants file exports named arrays/objects that represent database tables:

```typescript
// constants/sites.ts
import { SiteStatus } from "@/types"
import type { Site } from "@/types/sites"

export const sitesData: Site[] = [
  {
    id: "SITE-001",              // IDs follow {MODULE}-{NUMBER} pattern
    name: "Punggol Northshore BTO",
    address: "Block 123A Northshore Drive",
    city: "Punggol",
    state: "North-East Region",
    status: SiteStatus.UnderConstruction,  // Uses enum, not string
    progress: 72,
    projectCount: 4,
    workerCount: 42,
    budget: 8500000,              // In SGD, full number
    spent: 6120000,
    startDate: "2024-03-01",      // ISO date strings
    estimatedEndDate: "2026-08-31",
    description: "...",
    projectIds: ["PRJ-001", "PRJ-002"],  // Reference IDs for cross-module joining
  },
  // ... more entries
]
```

### 7.2 Cross-Module Joining Pattern
Entities link to each other via reference ID arrays. The page component performs the join:

```typescript
// In app/(main)/sites/[siteId]/page.tsx (the data joining layer)
const siteProjects = projectsData.filter((p) => site.projectIds.includes(p.id))
const projectWorkers = workersData.filter((w) => project.workerIds.includes(w.id))
const client = clientsData.find((c) => c.id === project.clientId)
```

### 7.3 Detail Page Data Assembly
Each detail page receives multiple data sources:
- The primary entity (e.g., `project`)
- Related entities (e.g., `workers[]`, `client`)
- Filtered/hydrated data ready for presentational components

### 7.4 Types Pattern
Types mirror the constants structure exactly:

```typescript
// types/sites.ts
import type { SiteStatus } from "./index"

export interface Site {
  id: string
  name: string
  address: string
  city: string
  state: string
  status: SiteStatus     // Enum from types/index.ts
  progress: number
  projectCount: number
  workerCount: number
  budget: number
  spent: number
  startDate: string
  estimatedEndDate: string
  description: string
  projectIds: string[]   // Cross-reference IDs
}
```

### 7.5 ID Naming Conventions
- Sites: `SITE-001`, `SITE-002`, etc.
- Projects: `PRJ-001`, `PRJ-002`, etc.
- Teams: `TEAM-001`, `TEAM-002`, etc.
- Workers: `WRK-001`, `WRK-002`, etc.
- Clients: `CLT-001`, `CLT-002`, etc.
- Units: `UNT-001`, `UNT-002`, etc.
- Materials: `MAT-001`, `MAT-002`, etc.
- Vendors: `VEN-001`, `VEN-002`, etc.

---

## 8. Route & Navigation Map

### 8.1 URL Structure

```
/dashboard                          → Dashboard
/sites                              → Site list
/sites/[siteId]                     → Site detail + Project cards
/projects                           → Project list (filterable by work type dropdown, action menus on cards)
/projects/new                       → Create new project (full form)
/projects/[projectId]               → Project detail + Status dropdown + Task list + Worker assignment + Team members + Client card + Activity logs
/projects/[projectId]/edit          → Edit project (full form, pre-populated)
/projects/[projectId]/tasks         → Project task kanban board (drag & drop, 4 columns)
/team                               → Team list (filterable by work type)
/team/[teamId]                      → Team detail + Members + Project history + Activity logs
/workers                            → Worker list (filterable by role)
/workers/[workerId]                 → Worker profile + Attendance + Payroll + Work history + Docs + Certs
/materials                          → Material dashboard + Inventory table
/materials/inventory                → Full inventory table
/materials/vendors                  → Vendor directory
/materials/orders                   → Purchase orders
/budget                             → Budget overview + Charts
/budget/expenses                    → Expense list (filterable by category)
/budget/billing                     → Billing/invoice table
/budget/profit-loss                 → P&L summary + Budget allocation
/properties                         → Property units grid (filterable by status)
/properties/[unitId]                → Unit detail + Pricing + Assignment
/sales                              → Sales overview + Bookings table
/sales/bookings                     → Bookings table
/sales/installments                 → Installment plan table
/rentals                            → Rental overview + Tenant list + Rent collection
/rentals/[tenantId]                 → Tenant detail + Lease + Rent payments
/vendors                            → Vendor directory
/vendors/[vendorId]                 → Vendor detail + Contracts
/vendors/contracts                  → Contracts table
/clients/[clientId]                 → Client profile + Contacts + Projects + Docs + Activity
/documents                          → Document list + Folder tree
/documents/[documentId]             → Document detail
/tasks                              → Kanban board
/tasks/approvals                    → Approval requests table
/tasks/snags                        → Snag/issue list
/reports                            → Report templates grid
/reports/[reportType]               → Report view
/notifications                      → Notification feed
/organization                       → Company profile + Users
/organization/users                 → Users table
/organization/settings              → Settings form
```

### 8.2 Sidebar Navigation Groups

```
Overview:      Dashboard
Core:          Sites, Projects, Team, Workers
Operations:    Materials, Budget, Vendors, Documents, Tasks
Business:      Properties, Sales, Rentals
Management:    Reports, Notifications, Organization
```

The sidebar is built in `components/app-sidebar.tsx` using shadcn `Sidebar`, `SidebarGroup`, `SidebarMenuButton` components. Active state is tracked via `usePathname()`.

---

## 9. Shared Components Reference

| Component | Props | Description |
|---|---|---|
| `PageHeader` | `title`, `description?`, `action?` | Page title + description + optional action button |
| `StatCard` | `title`, `value`, `icon`, `trend?` | Metric display card with icon |
| `DataTable<T>` | `columns`, `data`, `keyExtractor` | Generic table with typed columns and render functions |
| `SearchInput` | `placeholder?`, `value`, `onChange` | Search bar with magnifying glass icon |
| `FilterBar` | `options`, `selected`, `onChange` | Horizontal button filter group |
| `StatusBadge` | `label`, `variant` | Colored pill badge (success/warning/danger/info/neutral/default) |
| `EmptyState` | `icon`, `title`, `description?`, `action?` | Empty state placeholder |
| `LoadingSkeleton` | `variant?`, `count?` | Skeleton loader (card/table/detail variants) |

---

## 10. Key Design Patterns

### 10.1 Detail Page Layout (consistent across all modules)

```
space-y-8
  ├── Header (2xl heading + badges + metadata)
  ├── Stats row (4× StatCard grid)
  ├── Main info sections (2-column or single column with border cards)
  ├── Related entities (team members, workers, projects)
  ├── Activity logs (color-coded feed)
  └── Timeline/milestones (if applicable)
```

### 10.2 List Page Layout (consistent across all modules)

```
space-y-4
  ├── SearchInput + FilterBar (horizontal)
  ├── Grid of cards (sm:2 lg:3) or DataTable
  └── EmptyState (when no results)
```

### 10.3 Look & Feel
- **Rounded corners**: `rounded-xl` for cards, `rounded-lg` for smaller elements
- **Borders**: `border` (uses `--border` CSS variable)
- **Hover states**: `hover:bg-accent/50` for interactive cards
- **Badges**: `rounded-full` pills
- **Primary color**: Green-teal (oklch 0.508 0.118 165.612) — construction/engineering theme
- **Component spacing**: `gap-6` between sections, `gap-4` between cards
- **Padding**: `p-6` for page content, `p-4` for cards

---

## 11. Build & Dev Commands

```bash
# Development
pnpm dev                  # Start dev server with Turbopack

# Building
pnpm build                # Production build with type checking

# Type Checking
pnpm typecheck            # tsc --noEmit (without full build)

# Linting
pnpm lint                 # ESLint

# Formatting
pnpm format               # Prettier (all .ts/.tsx files)
```

---

## 12. Shadcn UI Version Notes

This project uses **Shadcn UI v4** with the **base-maia** style. Key differences from earlier versions:
- Uses **@base-ui/react** instead of Radix UI for primitives
- Components use `render` prop pattern instead of `asChild`:
  ```tsx
  <SidebarMenuButton render={<Link href="/dashboard" />}>
  ```
- Component imports from `@/components/ui/{component}`
- Tailwind v4 syntax with `@import "tailwindcss"` and `@theme inline` blocks
- CSS variables use oklch color space

---

## 13. Contributor Guidelines

1. **Read PROJECT_OVERVIEW.md first** to understand architecture
2. **Follow existing patterns** — consistency is more important than perfection
3. **Use the shared type system** — import enums from `@/types` for status/work-type values
4. **Add new data to constants/**, never hardcode in components
5. **Use the DataTable generic** for tables, always with typed column configs
6. **Use StatCard** for metrics, StatusBadge for statuses, EmptyState for no-data states
7. **Add new routes** by creating folders in `app/(main)/` with `page.tsx`
8. **Add new features** by creating folders in `features/` with one component per file
9. **Run `pnpm build`** before committing to catch type errors
10. **All currency must use `S$`** prefix for Singapore Dollar display
