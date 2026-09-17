# ConstruManage — Enterprise Real Estate & Construction Management Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Shadcn UI](https://img.shields.io/badge/shadcn%2Fui-v4_(base--maia)-000000?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-5.24.0-blue?style=for-the-badge&logo=maplibre&logoColor=white)](https://maplibre.org/)
[![Recharts](https://img.shields.io/badge/Recharts-3.8.0-22b5bf?style=for-the-badge)](https://recharts.org/)

**ConstruManage** is a modern, enterprise-grade front-end ERP and operations management platform designed specifically for real estate developers, general contractors, HDB/condominium builders, and property asset managers in Singapore. 

The platform covers the entire lifecycle of real estate development: from land and site acquisition, multi-trade project planning, workforce and subcontract management, materials inventory, and financial auditing to unit sales, property leasing, snag resolution, and executive reporting.

---

## Table of Contents

- [1. Project Goals & Target Audience](#1-project-goals--target-audience)
- [2. System Architecture & Tech Stack](#2-system-architecture--tech-stack)
- [3. Key Platform Capabilities](#3-key-platform-capabilities)
- [4. Complete Module Breakdown](#4-complete-module-breakdown)
  - [Core Operations](#core-operations)
  - [Operational Logistics & Control](#operational-logistics--control)
  - [Commercial & Asset Management](#commercial--asset-management)
  - [Governance, CRM & Management](#governance-crm--management)
- [5. Route & Navigation Map](#5-route--navigation-map)
- [6. Directory Structure](#6-directory-structure)
- [7. Data Architecture & Design Patterns](#7-data-architecture--design-patterns)
- [8. Singapore Localization & Standards](#8-singapore-localization--standards)
- [9. Getting Started](#9-getting-started)
- [10. Production Readiness & Backend Roadmap](#10-production-readiness--backend-roadmap)

---

## 1. Project Goals & Target Audience

### The Problem
Traditional construction and real estate development operations suffer from severe fragmentation:
- Site supervisors track milestones on whiteboards and WhatsApp groups.
- Labour allocation and certifications (e.g., CSOC/BCSS) exist in physical folders or disconnected spreadsheets.
- Supply chain logistics and site inventories face uncoordinated stockouts and delayed purchase approvals.
- Post-handover sales and rental collections are isolated from project accounting and defect tracking.

### The Solution
ConstruManage unifies all construction, operational, financial, and post-construction business flows into a high-performance single pane of glass.

```mermaid
flowchart LR
    A[Land & Sites] --> B[Multi-Trade Projects]
    B --> C[Workforce & Teams]
    B --> D[Materials & Orders]
    B --> E[Geospatial Map]
    B --> F[Budget & Invoices]
    A --> G[Properties & Units]
    G --> H[Sales & Installments]
    G --> I[Tenancy & Rentals]
    B --> J[Defects & Snag Lists]
    F & H & I --> K[Executive Reports]
```

### Target Audience
- **Real Estate Developers:** Private condominium developers, Executive Condominium (EC) builders, commercial property developers.
- **HDB Main Contractors & Subcontractors:** Main contractors handling Build-To-Order (BTO) precincts and multi-disciplinary subcontractors (Plumbing, Electrical, HVAC, Landscaping).
- **Property & Facility Asset Managers:** Real estate agencies and asset management offices tracking long-term tenancy leases, installment plans, and maintenance snags.

---

## 2. System Architecture & Tech Stack

The application is built on modern web standards with strict TypeScript validation, Next.js App Router performance, and accessible UI components.

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Framework** | [Next.js](https://nextjs.org/) | `16.2.6` | App Router, SSR layout system, Turbopack dev pipeline |
| **UI Library** | [React](https://react.dev/) | `19.2.4` | Component architecture with `"use client"` hydration boundaries |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `5.x` | Strict type validation, zero-`any` policy, shared domain models |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `v4` | Modern CSS variable styling with OKLCH dynamic palettes |
| **Component Primitives** | [Shadcn UI](https://ui.shadcn.com/) / [@base-ui/react](https://base-ui.com/) | `v4 (base-maia)` | Accessible, composable UI primitives via `@base-ui/react` |
| **Geospatial Mapping** | [MapLibre GL](https://maplibre.org/) | `5.24.0` | High-performance interactive Vector GIS mapping with dark/light Carto basemaps |
| **Data Visualization** | [Recharts](https://recharts.org/) | `3.8.0` | Responsive financial charts, P&L comparisons, and progress analytics |
| **Forms & Validation** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | `7.81` / `4.4` | Form state management and schema validation |
| **Date & Time Utilities** | [date-fns](https://date-fns.org/) | `4.4.0` | Lightweight ISO date manipulation and localized Singapore formatting |
| **Icons & Feedback** | [Lucide React](https://lucide.dev/) + [Sonner](https://sonner.emilkowal.ski/) | `1.24` / `2.0` | Comprehensive icon kit and toast alert system |
| **Theming** | [next-themes](https://github.com/pacocoursey/next-themes) | `0.4.6` | Dark mode and light mode toggle system |
| **Package Manager** | [pnpm](https://pnpm.io/) | `9.x+` | Fast, disk space-efficient dependency management with workspace support |

---

## 3. Key Platform Capabilities

- **Interactive Geospatial Intelligence:** Full-screen GIS mapping engine powered by MapLibre GL showing project locations across Singapore, categorized by trade with custom status pins and dynamic bounds zooming.
- **Project Kanban Task Engine:** Native HTML5 Drag-and-Drop Kanban boards with real-time status lane transfers (Issued → In Progress → Completed → Cancelled) and task creation dialogs.
- **Relational In-Memory Data Store:** Complete mock database layer in `constants/` with relational keys (`SITE-XXX`, `PRJ-XXX`, `WRK-XXX`, `CLT-XXX`, `UNT-XXX`) supporting joins across projects, teams, workers, and clients without a live backend.
- **Two-Tier Task Management:** Global site operational tasks (with approval requests and snag lists) alongside project-level engineering task tracking.
- **Comprehensive Financial Intelligence:** Budget allocation progress, expense tracking with categorical breakdown, progressive client billing, and multi-period P&L reporting.
- **End-to-End Workforce Profiles:** Worker records detailing daily wages, monthly attendance percentages, verified Singapore safety certifications (e.g., CSOC, BCSS), document compliance, and historical team assignments.
- **Asset Transition (Construction → Sales/Rentals):** Direct conversion of completed development sites into property inventory (units, penthouses, commercial spaces) linked to installment sales contracts or rental lease agreements.
- **Dark / Light Mode System:** Engineered with Tailwind CSS v4 and OKLCH color spaces for high-contrast viewing across jobsite tablets and office workstations.

---

## 4. Complete Module Breakdown

ConstruManage comprises **18 operational modules** organized into clean navigational domains:

### Core Operations

#### 1. Executive Dashboard (`/dashboard`)
- **Key Metrics:** Real-time KPI stat cards for Total Sites, Active Projects, On-Site Workforce, and Monthly Revenue (S$).
- **Visual Analytics:** 7-month comparative Revenue vs. Expenses Recharts bar visualization and multi-site project completion bars.
- **Operations Feed:** Chronological activity timeline and upcoming deadlines tagged with priority badges (Urgent, High, Medium, Low).
- **Quick Actions:** Instant modal shortcuts to spawn sites, projects, workers, orders, or generate reports.

#### 2. Sites Management (`/sites`, `/sites/[siteId]`)
- **Hierarchy Anchor:** Acts as the parent container for multiple work projects across Singapore districts.
- **Site Overview:** Filterable grid by status (Planning, Under Construction, Completed, On Hold).
- **Detailed Insights:** Site statistics (Total Budget, Expenditure, Headcount, Start Date), budget consumption bars, and child project cards linking directly to project workspaces.

#### 3. Multi-Trade Projects (`/projects`, `/projects/new`, `/projects/[projectId]`, `.../edit`, `.../tasks`, `.../activity`)
- **Work-Type Segregation:** Manages projects across 8 specialized work types: Construction, Plumbing, Electrical, Interior, Landscaping, Roofing, Painting, and HVAC.
- **Project Creation & Editing:** Comprehensive validation forms supporting budget allocation, dates, client assignment, and work types with auto-generated `PRJ-XXX` identifiers.
- **Project Control Center:** Dynamic status selector with a one-click "Mark Complete" action, worker roster assignment dialogs, client cards, milestone timelines, and activity audit logs.
- **Kanban Task Board (`/projects/[projectId]/tasks`):** 4-column drag-and-drop task management board for project-level task execution.

#### 4. Geospatial Project Map (`/map`)
- **GIS Cartography:** Vector map integration displaying active Singapore construction coordinates.
- **Interactive Filtering:** Toggle views by trade specialty (Construction, Electrical, Plumbing, etc.) and project status.
- **Fly-to Interaction:** Selecting any project card automatically centers and zooms the camera to the project coordinates, displaying metadata and budget info.

#### 5. Specialized Teams & Crews (`/team`, `/team/[teamId]`)
- **Crew Specialization:** Tracks dedicated subcontractor crews categorized by trade.
- **Team Leadership:** Detailed profiles for Team Leads with contact info, performance rating, and tenure.
- **Roster & Project History:** Active member avatar stacks, current project progress, completed project log, and team activity feeds.

#### 6. Workforce & Labour Management (`/workers`, `/workers/[workerId]`)
- **Worker Dossier:** Comprehensive profile tracking role, team, site, experience, daily wage (S$), and ratings.
- **Safety & Certifications:** Tracks industry certifications (CSOC, BCSS, Work-At-Height) with expiration alerts and verification status.
- **Document Management:** Secure list of uploaded worker documents (Work Permits, NRIC/FIN copies, medical assessments).
- **Payroll & Attendance:** Monthly work days logged, daily rate calculations, total payouts, and disbursement status.

---

### Operational Logistics & Control

#### 7. Materials & Inventory (`/materials`, `/materials/inventory`, `/materials/vendors`, `/materials/orders`)
- **Stock Dashboard:** Metrics on active inventory items, low stock warnings, suppliers, and total valuation (S$).
- **Inventory Ledger:** Real-time stock levels, minimum threshold alerts, unit costs, and site location mapping.
- **Purchase Orders:** Procurement tracking from draft to approval, transit, delivery, and cancellation.
- **Supplier Directory:** Catalog of approved construction material suppliers with ratings.

#### 8. Budget & Financial Accounting (`/budget`, `/budget/expenses`, `/budget/billing`, `/budget/profit-loss`)
- **Fiscal Overview:** High-level statistics on Total Budget, Capital Deployed, Invoiced Amounts, and Collections.
- **Expense Categorization:** Interactive donut charts breaking down costs by Labour, Materials, Equipment, Subcontractors, and Utilities.
- **Client Invoicing:** Detailed billing schedule with payment status flags (Paid, Partial, Pending, Overdue).
- **Profit & Loss Analytics:** 7-month P&L statements displaying revenues, direct costs, net profits, and profit margins.

#### 9. Vendors & Subcontractors (`/vendors`, `/vendors/[vendorId]`, `/vendors/contracts`)
- **Vendor Directory:** Searchable registry of trade subcontractors with performance ratings and compliance status.
- **Contract Ledger:** Active and historical vendor contracts detailing project assignments, values (S$), and durations.
- **Vendor Profiles:** Contract history, contact persons, and past payment logs.

#### 10. Document Management System (`/documents`, `/documents/[documentId]`)
- **Centralized Repository:** Hierarchical folder organization (Architectural Drawings, BCA Permits, Legal Contracts, Engineering Reports, Site Photos).
- **Document Inspection:** Metadata inspection including file size, MIME type, uploader, version, and site tags.

#### 11. Tasks, Approvals & Snags (`/tasks`, `/tasks/approvals`, `/tasks/snags`)
- **Global Kanban Board:** Organization-wide task board across To Do, In Progress, In Review, and Done.
- **Approval Workflows:** Management approval requests for material purchases, design changes, and variations.
- **Snag & Defect Management:** Defect tracking tagged by severity (Minor, Major, Critical) with reporter, assignee, and BCA standard compliance resolution dates.

---

### Commercial & Asset Management

#### 12. Property Units & Inventory (`/properties`, `/properties/[unitId]`)
- **Asset Catalog:** Manages residential and commercial units created from completed projects (HDB BTOs, Executive Condos, Penthouses, Strata Offices).
- **Unit Specifications:** Floor plans, bedroom/bathroom counts, square footage, facing, pricing (S$), and allocation status (Available, Booked, Sold, Rented).

#### 13. Unit Sales & Progressive Installments (`/sales`, `/sales/bookings`, `/sales/installments`)
- **Sales Funnel:** Tracks buyer bookings, down payments, and total transaction values.
- **Progressive Payment Schedules:** Structured installment milestones (Foundation Stage, Structural Frame, Walls & Roofing, Handover) with bank loan / CPF deduction status.

#### 14. Tenancy & Rental Management (`/rentals`, `/rentals/[tenantId]`)
- **Lease Administration:** Tenant profiles, unit associations, security deposit tracking, and lease durations.
- **Rent Collection:** Monthly rent payment ledgers, payment date tracking, and automated overdue flags.

---

### Governance, CRM & Management

#### 15. Client Relationship Management (`/clients`, `/clients/[clientId]`)
- **Client Directory:** Corporate and government developer profiles (e.g., Housing & Development Board, private developers).
- **Client Profiles:** Company UEN, registered office, key executive contacts, ongoing and completed project portfolios, billing history, and relationship activity feeds.

#### 16. Business Intelligence & Reports (`/reports`, `/reports/[reportType]`)
- **8 Pre-built Executive Reports:**
  - Financial Summary & Cash Flow
  - Project Progress & Milestones
  - Workforce Attendance & Overtime
  - Material Stock & Depletion
  - Sales Pipeline & Revenue Velocity
  - Rental Yield & Occupancy Rates
  - Budget vs. Actual Variance
  - Worker Productivity & Safety Records
- **Interactive Visualizer:** In-browser report viewer with summary metrics, data tables, and dynamic visual graphs.

#### 17. Notifications & Alerts (`/notifications`)
- **Notification Center:** Filterable event feed categorized by Tasks, Payments, Approvals, and Safety/Inventory alerts.
- **Audit Indicators:** Visual unread accents and priority indicators to ensure urgent site issues are addressed immediately.

#### 18. Organization & RBAC (`/organization`, `/organization/users`, `/organization/settings`)
- **Corporate Entity Profile:** Company UEN, registered address, establishment year, and executive personnel.
- **Role-Based Access Control (RBAC):** Multi-role access matrix supporting 7 user tiers: `Owner`, `Admin`, `SiteManager`, `TeamLead`, `Worker`, `Accountant`, and `Client`.
- **System Settings:** Configurable preferences for automated email alerts, SMS dispatch, weekly executive summaries, and dark theme defaults.

---

## 5. Route & Navigation Map

```
app/(main)/
├── dashboard/                  # Executive dashboard
├── sites/                      # Sites list
│   └── [siteId]/               # Site detail with linked projects
├── projects/                   # Multi-trade projects list
│   ├── new/                    # Create project wizard
│   └── [projectId]/            # Project detail & worker assignment
│       ├── edit/               # Edit project details
│       ├── tasks/              # Project-specific drag-and-drop Kanban
│       └── activity/           # Project activity timeline
├── map/                        # MapLibre GL geospatial map
├── team/                       # Teams list
│   └── [teamId]/               # Team detail & roster
├── workers/                    # Workers directory
│   └── [workerId]/             # Worker profile, payroll & certs
├── materials/                  # Material dashboard
│   ├── inventory/              # Inventory ledger
│   ├── vendors/                # Material vendors
│   └── orders/                 # Purchase orders
├── budget/                     # Budget overview & charts
│   ├── expenses/               # Categorized expense ledger
│   ├── billing/                # Client billing invoices
│   └── profit-loss/            # P&L statement & budget allocation
├── properties/                 # Property units directory
│   └── [unitId]/               # Unit specifications & tenant/buyer info
├── sales/                      # Sales overview
│   ├── bookings/               # Unit booking ledger
│   └── installments/           # Progressive payment schedules
├── rentals/                    # Rental overview
│   └── [tenantId]/             # Tenant profile & lease records
├── vendors/                    # Subcontractors list
│   ├── [vendorId]/             # Vendor profile
│   └── contracts/              # Vendor contracts
├── clients/                    # Client directory
│   └── [clientId]/             # Client profile & project history
├── documents/                  # Document library & folder tree
│   └── [documentId]/           # Document metadata & preview
├── tasks/                      # Global operations Kanban
│   ├── approvals/              # Management approval requests
│   └── snags/                  # Defect & snag ledger
├── reports/                    # Report template catalog
│   └── [reportType]/           # Dynamic report viewer
├── notifications/              # System notifications feed
└── organization/               # Company corporate profile
    ├── users/                  # User accounts & RBAC badges
    └── settings/               # System & notification preferences
```

---

## 6. Directory Structure

```
constraction-management/
├── app/
│   ├── layout.tsx              # Root HTML layout, font setup & ThemeProvider
│   ├── page.tsx                # Root redirect to /dashboard
│   ├── globals.css             # Tailwind v4 theme, OKLCH variables & typography
│   └── (main)/
│       ├── layout.tsx          # SidebarProvider shell with AppSidebar & trigger
│       └── ...                 # 18 module route directories
│
├── components/
│   ├── app-sidebar.tsx         # Collapsible main navigation sidebar
│   ├── theme-provider.tsx      # next-themes wrapper
│   └── ui/                     # 60+ Shadcn UI primitives (@base-ui/react)
│
├── features/                   # Domain-driven feature components
│   ├── shared/                 # Common reusable components:
│   │   ├── page-header.tsx     # Standard title, description & CTA action
│   │   ├── stat-card.tsx       # KPI card with icon, metric & trend
│   │   ├── data-table.tsx      # Generic typed data table with renderers
│   │   ├── search-input.tsx    # Debounced search bar
│   │   ├── filter-bar.tsx      # Filter button group
│   │   ├── status-badge.tsx    # Semantic color-coded pill badge
│   │   ├── empty-state.tsx     # Illustrated empty state fallback
│   │   └── loading-skeleton.tsx# Shimmer loading skeleton variants
│   ├── map/                    # MapLibre GL map component & filter page
│   ├── dashboard/              # Dashboard charts, metrics & activity
│   ├── sites/                  # Site cards, detail headers & stats
│   ├── projects/               # Project lists, kanban tasks & forms
│   └── ...                     # Feature folders for every module
│
├── constants/                  # Relational mock database layer
│   ├── index.ts                # Re-exports all constant data
│   ├── sites.ts                # Singapore sites data
│   ├── projects.ts             # Projects with geo-coordinates & metadata
│   ├── project-tasks.ts        # Task data for Kanban boards
│   ├── workers.ts              # Workers, payroll & certifications
│   ├── team.ts                 # Crews and lead assignments
│   ├── materials.ts            # Stock items, vendors & purchase orders
│   ├── budget.ts               # Expenses, invoices & P&L figures
│   ├── properties.ts           # Property units and specifications
│   ├── sales.ts                # Bookings & progressive payment schedules
│   ├── rentals.ts              # Tenants & lease agreements
│   ├── vendors.ts              # Subcontractors & contracts
│   ├── clients.ts              # Client organizations & contacts
│   ├── documents.ts            # Blueprints, permits & document tree
│   ├── tasks.ts                # Operations tasks, approvals & snags
│   ├── reports.ts              # Report templates & metrics
│   ├── notifications.ts        # System notifications
│   └── organization.ts         # Company profile & user accounts
│
├── types/                      # TypeScript domain definitions
│   ├── index.ts                # Domain enums (WorkType, SiteStatus, etc.)
│   ├── shared.ts               # Shared interfaces (Address, ContactInfo)
│   └── [module].ts             # Module-specific type interfaces
│
├── hooks/
│   ├── use-mobile.ts           # Responsive viewport hook for sidebar
│   └── use-drag-and-drop.ts    # Native HTML5 drag-and-drop Kanban hook
│
├── lib/
│   └── utils.ts                # clsx + tailwind-merge helper (cn)
│
├── package.json
├── tsconfig.json
└── pnpm-lock.yaml
```

---

## 7. Data Architecture & Design Patterns

### Unidirectional Data Flow
ConstruManage follows a predictable data flow pattern that strictly decouples data joining from presentation:

```
constants/{module}.ts  ──>  app/(main)/{module}/page.tsx  ──>  features/{module}/{component}.tsx
   [Mock Data Layer]          [Data Controller / Joins]           [Pure Presentational UI]
```

1. **Constants Layer:** Exports strongly typed array collections representing database tables.
2. **Page Layer:** Server/Client page components retrieve data, perform relational cross-module joins (e.g., matching `project.workerIds` to `workersData`), and pass props down.
3. **Feature Layer:** Pure presentational components render UI using standard design tokens without direct access to data stores.

### Relational Key Conventions
All entities use standardized uppercase prefixed IDs for clean foreign key referencing:
- Sites: `SITE-001`
- Projects: `PRJ-001`
- Teams: `TEAM-001`
- Workers: `WRK-001`
- Clients: `CLT-001`
- Units: `UNT-001`
- Materials: `MAT-001`
- Vendors: `VEN-001`
- Documents: `DOC-001`

### Component Design Principles
- **PageHeader Uniformity:** Every view begins with a `PageHeader` containing a breadcrumb/title, operational description, and standard action buttons.
- **Stats Row:** Key overview metrics are presented via 4-column responsive `StatCard` grids.
- **Consistent Badging:** Statuses leverage `StatusBadge` mapped directly to domain enums (`SiteStatus`, `ProjectStatus`, `PaymentStatus`, etc.).
- **Interactive Feedback:** User interactions (saving projects, assigning workers, moving kanban cards) provide immediate visual feedback and Sonner toasts.

---

## 8. Singapore Localization & Standards

ConstruManage is designed with the Singapore construction and real estate ecosystem built into its core:

- **Currency:** All financial figures are standardized to Singapore Dollars (**`S$`** / SGD).
- **Statutory Regulatory Alignment:**
  - **BCA (Building & Construction Authority):** Defect classifications, green mark considerations, and snag resolution standards.
  - **MOM (Ministry of Manpower):** Worker safety certifications including CSOC (Construction Safety Orientation Course) and BCSS (Building Construction Supervisors Safety Course).
  - **URA & HDB:** Built-To-Order (BTO) project stages, Executive Condominium (EC) specifications, and gross floor area tracking.
  - **Utilities:** References to PUB (Public Utilities Board) and SP Services for electrical and plumbing inspections.
- **Enterprise Verification:** Corporate profiles adhere to Singapore's **UEN** (Unique Entity Number) format.
- **Geographic Coverage:** Full site coordinates across all Singapore planning areas (Punggol, Jurong East, Tampines, Bukit Timah, Woodlands, Raffles Place, Sengkang, Tanjong Pagar).

---

## 9. Getting Started

### Prerequisites
- **Node.js:** `v20.x` or higher (LTS recommended)
- **Package Manager:** `pnpm` (`v9.x` or higher)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/BISHAL120/Constraction-Management.git
   cd Constraction-Management
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Start the local development server:**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Starts the Next.js development server with Turbopack |
| `pnpm build` | Builds the optimized production application |
| `pnpm start` | Runs the compiled production server |
| `pnpm typecheck` | Executes TypeScript type validation without emitting code (`tsc --noEmit`) |
| `pnpm lint` | Runs ESLint 9 to verify code standards |
| `pnpm format` | Formats all `.ts` and `.tsx` source files using Prettier and Tailwind plugin |

---

## 10. Production Readiness & Backend Roadmap

While currently functioning as a high-fidelity front-end application with in-memory persistence, the architecture is designed for immediate backend integration:

1. **Database Persistence:** 
   The type models in `types/*.ts` map 1:1 with relational database schemas. The `constants/*.ts` data layer can be replaced with **Prisma ORM**, **Drizzle**, or **Supabase** queries.
2. **Authentication & Multi-Tenancy:**
   The `app/(main)/layout.tsx` boundary is prepared for auth middleware integration using **Auth.js (NextAuth)** or **Clerk**, binding users to the RBAC roles established in `types/organization.ts`.
3. **Cloud Storage for Documents & Blueprints:**
   Connect the document management system (`/documents`) to an **AWS S3** or **Google Cloud Storage (GCS)** bucket for real file uploads, CAD drawing previews, and BIM models.
4. **Live Real-Time WebSockets:**
   Integrate WebSockets or Supabase Realtime to stream live worker check-ins, sensor-driven material threshold alerts, and instant Kanban task updates across distributed site teams.

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
