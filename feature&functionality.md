# Feature & Functionality Review

Scope: complete the **frontend with mock data**, fully interactive, for an **international construction / developer CRM**. No backend yet.

Legend: 🟢 exists and works · 🟡 exists but read-only or partial · 🔴 missing

---

## 1. Honest assessment of the current state

**What's good**
- The module breakdown is broad. It covers the whole developer lifecycle: land/site → project → build → sell/rent → handover.
- The hierarchy is sound: Site → Projects (by work type) → Tasks / Workers / Teams.
- Types and mock data are well structured and map cleanly to a future database schema.
- The shared UI kit (`DataTable`, `PageHeader`, `StatCard`, `FilterBar`, `EmptyState`) is a good base.

**What's holding it back**
1. **Only Projects is truly interactive.** Every other module is a read-only view. A demo or client walkthrough breaks the moment someone clicks "Add".
2. **There is no shared state.** Each page copies mock arrays into its own `useState`. An edit on one page doesn't show up on another, and nothing survives a refresh.
3. **It is Singapore-only.** Currency (SGD), IDs (UEN), authorities (HDB, BCA) and tax are hardcoded. "International" means these must become configurable.
4. **It is mostly a viewer, not a CRM.** There's no pipeline, no lead tracking, no communication history and no follow-ups.
5. **Several UI controls are inert.** Examples are the settings toggles, the quick actions and the report types.

---

## 2. Foundation work (do this first)

These unblock everything else, so they come before any new feature.

| # | Item | Why |
|---|------|-----|
| F1 | **Global mock data store** (Zustand or React Context + reducer), with one slice per module | A single source of truth. Edits on one page appear everywhere. |
| F2 | **localStorage persistence + "Reset demo data" button** | State survives refresh, and the demo can be reset in one click. |
| F3 | **Repository layer** (`getProjects()`, `createProject()`, …) wrapping the store | Pages never import `constants/` directly, so the later swap to a real API only touches this layer. |
| F4 | **Generic CRUD kit**: `FormDialog`, `ConfirmDialog`, `DeleteButton`, `useCrud()` | One pattern for 17 modules, with no hand-built dialogs each time. |
| F5 | **Forms standard**: `react-hook-form` + `zod` schemas per entity | Consistent validation. The same schemas are reusable on the server later. |
| F6 | **Toasts** (`sonner`) on every create, update and delete, with **Undo** on delete | Gives immediate feedback and makes the app feel real. |
| F7 | **`loading.tsx`, `error.tsx`, `not-found.tsx`** + skeletons, with a small artificial delay in the repository layer | Loading states get built now, not retrofitted. |
| F8 | **Server-side style table**: sorting, pagination, column visibility, saved filters, CSV export | Every list needs this. Build it once in `DataTable`. |
| F9 | **Derived data, not hardcoded**: dashboard totals, project spent, site progress and budget utilisation computed from the store | Numbers stay consistent across pages. |
| F10 | **Global search / command palette** (`cmdk` is already installed) | Jump to any project, worker, client, unit or document. |

---

## 3. International readiness (core to the brief)

| # | Feature | Notes |
|---|---------|-------|
| I1 | **Multi-currency** | Each project/company has a base currency. Support a display currency, exchange rates (mock table), and per-transaction currency. |
| I2 | **Multi-country / multi-entity** | An organization can have several legal entities (subsidiaries), each with its own country, tax ID, currency and fiscal year. |
| I3 | **Localised tax** | Configurable tax rules (GST, VAT, sales tax, withholding), applied on invoices, bills and rent. |
| I4 | **Units of measure** | A metric / imperial toggle (m² / sq ft, kg / lb) with conversion in materials, areas and properties. |
| I5 | **Timezone and date format** | Per-user setting. Projects in different regions show correct local times. |
| I6 | **i18n** | English first, with the structure ready for more languages (`next-intl`). Include RTL support for Arabic markets. |
| I7 | **Region-aware compliance** | Replace hardcoded HDB/BCA with a configurable "Authority / Permit" model (building permits, inspections, certificates by country). |
| I8 | **Generic addressing** | Country, state or region, city and postal code. Real geocoding is deferred, but the form should be generic. |
| I9 | **Localised workforce rules** | Work permits and visas, working-hour rules, overtime rates, public holidays by country, and local labour categories. |

---

## 4. Module-by-module: what to add or improve

### 4.1 Dashboard
- 🟡 Make every stat derived from the store (F9).
- 🔴 **Role-based dashboards**: Owner (finance), Site Manager (progress, safety), Accountant (payables), Sales (pipeline).
- 🔴 Configurable widgets: show, hide and reorder.
- 🔴 Date-range selector (this month, quarter, YTD, custom).
- 🔴 Portfolio health: budget variance, schedule variance (SPI / CPI), risk heat-map.
- 🔴 "Needs attention" panel: overdue tasks, expiring permits and contracts, low stock, overdue payments.
- 🔴 Wire the quick actions to actually open create dialogs.

### 4.2 Sites
- 🟡 Full create, edit and archive.
- 🔴 Site details: land title, plot size, zoning, permits, boundaries, surveyor reports.
- 🔴 Site diary / daily log: weather, headcount, work done, delays and photos.
- 🔴 Site photo gallery with timeline (progress photos by date).
- 🔴 Site access control and gate logs (who is on site now).
- 🔴 Safety: incident log, toolbox talks, PPE checks, inspections, near-misses.
- 🔴 Equipment and plant on site.

### 4.3 Projects
- 🟢 Create, edit, tasks, kanban and workers (the most complete module).
- 🔴 **Delete / archive** and **duplicate as template**.
- 🔴 **Gantt chart / schedule**: task dependencies, critical path, baseline vs actual.
- 🔴 **Phases / WBS** (work breakdown structure): Phase → Work package → Task.
- 🔴 **Change orders / variations**: request, price impact, approval, and the effect on budget and schedule.
- 🔴 **RFIs** (requests for information) and **submittals**.
- 🔴 **Risk register**: probability, impact, owner and mitigation.
- 🔴 **Daily / weekly progress reports** (auto-generated from logs).
- 🔴 Comments and @mentions on tasks, with attachments and checklists.
- 🔴 Task subtasks, dependencies, recurring tasks, time estimates and time tracking.
- 🔴 Multiple views for the task board: list, calendar, timeline.
- 🔴 Drawings and plans linked to the project (see Documents).
- 🔴 **Handover / defects liability period** tracker.

### 4.4 Map
- 🟡 Make it filterable (status, work type, country) and add clustering.
- 🔴 Click-to-place: choose a location on the map when creating a site or project.
- 🔴 Layers: sites, properties, vendors, workers' last known location.
- 🔴 Route and distance to site.

### 4.5 Team and Workers
- 🟡 Full CRUD and team assignment.
- 🔴 **Attendance**: clock in/out, geofence mock, shift patterns, overtime.
- 🔴 **Payroll**: pay periods, rates (hourly / daily / piece), deductions, payslip view and export.
- 🔴 **Certifications and licences** with expiry alerts (safety card, crane operator, electrical licence).
- 🔴 **Skills matrix** and availability calendar.
- 🔴 **Leave management** and approvals.
- 🔴 **Subcontractor workforce** versus direct employees.
- 🔴 Performance notes, incident history, onboarding checklist.
- 🔴 Resource planning: who is over- or under-allocated across projects.

### 4.6 Materials and Inventory
- 🟡 Full CRUD on items, stock adjustments and purchase orders.
- 🔴 **Purchase workflow**: Requisition → Approval → PO → Goods received → Invoice (three-way match).
- 🔴 **Request for quotation (RFQ)** and vendor quote comparison.
- 🔴 Stock movements ledger: in, out, transfer between sites, wastage.
- 🔴 Reorder points with auto-suggested POs.
- 🔴 Material usage versus the BOQ / budget per project.
- 🔴 Delivery tracking and delivery notes.
- 🔴 Equipment / tool register with check-out and maintenance schedule.

### 4.7 Budget and Financials
- 🟡 Expense CRUD, billing and a P&L view.
- 🔴 **Budget structure**: cost codes / categories, budget versions, revisions and forecast-to-complete.
- 🔴 **BOQ** (bill of quantities) and **cost estimation** (quantity × rate, markup, contingency).
- 🔴 **Invoicing**: client invoices, progress claims / interim payment certificates, retention, PDF preview.
- 🔴 **Accounts payable and receivable** with ageing reports.
- 🔴 Payment recording, partial payments, receipts and reminders.
- 🔴 **Cash-flow forecast** and project cash-flow curve (S-curve).
- 🔴 Approval workflow for expenses by amount threshold.
- 🔴 Petty cash and expense claims with receipt upload.
- 🔴 Bank accounts, reconciliation view, and export to accounting tools (mock "Export to Xero/QuickBooks").

### 4.8 Vendors and Subcontractors
- 🟡 Vendor CRUD and contracts list.
- 🔴 **Prequalification / onboarding**: licences, insurance, safety record, references.
- 🔴 **Vendor rating** (quality, price, delivery, safety) and a blacklist.
- 🔴 **Tendering / bidding**: invite vendors, collect bids, compare, award.
- 🔴 Contract lifecycle: draft → signed → active → closed, with retention, milestones and payment schedule.
- 🔴 Insurance and licence expiry alerts.
- 🔴 Vendor portal view (what an external vendor would see).

### 4.9 Documents
- 🟡 Folder tree and list.
- 🔴 **Upload (mock)**, drag and drop, preview for PDF and image, download.
- 🔴 **Version control** (v1, v2, superseded) and approvals / sign-off.
- 🔴 Document types: drawings, permits, contracts, certificates, reports, photos.
- 🔴 Tagging, linking to a project, site, unit or vendor, and expiry dates.
- 🔴 Drawing register and revision log.
- 🔴 E-signature flow (mock).
- 🔴 Templates: contracts, letters and quotations, with merge fields.

### 4.10 Tasks, Approvals and Snags
- 🟡 Lists and boards.
- 🔴 Approve / reject with comments, plus a history trail.
- 🔴 **Snagging / punch list**: photo, location pin on a drawing, assignee, deadline, re-inspection, close-out.
- 🔴 **Inspections and quality checklists** (ITP: inspection and test plans).
- 🔴 A unified "My tasks" inbox across all modules.

### 4.11 Properties (units)
- 🟡 List and detail.
- 🔴 Full CRUD, with bulk-create units for a floor or building.
- 🔴 **Interactive floor plan and stacking plan**: click a unit on the building diagram to see its status (available, reserved, sold, rented).
- 🔴 Unit specifications, finishes, price list and price history.
- 🔴 Photos, floor plan files and virtual tour links.
- 🔴 Amenities and common areas.
- 🔴 Facility management: maintenance requests, work orders and asset register after handover.

### 4.12 Sales (developer side)
- 🟡 Bookings and installments views.
- 🔴 **Lead and sales pipeline (Kanban)**: Lead → Contacted → Site visit → Negotiation → Booked → Contracted → Handover.
- 🔴 **Lead capture**: source (website, agent, walk-in, referral), score, duplicates.
- 🔴 **Agents / brokers** and commission tracking.
- 🔴 **Reservation → Sale and Purchase Agreement → Payment schedule** flow.
- 🔴 Installment plan builder (down payment, stage-based payments tied to construction milestones) and payment recording.
- 🔴 Quotation / offer generator with a PDF preview.
- 🔴 Price lists, discounts and promotions, and cancellations or refunds.
- 🔴 Buyer documents (KYC, ID, proof of funds).
- 🔴 Sales forecast and conversion funnel.

### 4.13 Rentals
- 🟡 Tenant list, lease detail and rent collection views.
- 🔴 Lease lifecycle: application → screening → lease → renewal → termination, with a renewal-reminder timeline.
- 🔴 Rent schedule, invoices, late fees and deposit tracking.
- 🔴 Utility and service-charge billing.
- 🔴 Maintenance requests from tenants (with status flow).
- 🔴 Vacancy and occupancy dashboard, with rent-roll export.
- 🔴 Move-in and move-out inspection checklist.
- 🔴 Tenant portal view (mock).

### 4.14 Clients (CRM core)
- 🟡 List and detail.
- 🔴 **Full CRM**: contacts and companies (several contacts per client), roles, and decision-makers.
- 🔴 **Activity timeline**: calls, emails, meetings and notes, with follow-up reminders and tasks.
- 🔴 **Opportunities / deal pipeline** (for B2B clients such as an HDB-type client or a private developer).
- 🔴 Client types: buyer, tenant, B2B client, investor.
- 🔴 Tags, segments, custom fields and an owner / account manager.
- 🔴 Communication log with email templates (mock send) and a WhatsApp / SMS template stub.
- 🔴 Client satisfaction (NPS / survey) and complaint tracking.
- 🔴 Import and export (CSV) and duplicate merge.

### 4.15 Reports
- 🟡 Currently a single static report.
- 🔴 A **real report catalogue**, each derived from the store: Project status, Budget vs actual, Cash flow, Payables / receivables ageing, Sales performance, Occupancy / rent roll, Worker attendance and payroll, Inventory valuation, Safety statistics, Vendor performance.
- 🔴 Filters (date range, site, project, currency), charts plus a table, **export PDF / CSV / Excel**.
- 🔴 Saved and scheduled reports (mock), and a custom report builder (pick fields and group by).

### 4.16 Notifications
- 🟡 A static list.
- 🔴 Stored read / unread state, mark all as read, filter by type, and a bell with a badge in the top bar.
- 🔴 Notification generation from real events (task assigned, approval needed, payment overdue, stock low, permit expiring).
- 🔴 Per-user notification preferences (make the settings toggles actually work).
- 🔴 A real-time feel using a mock event stream or timed events.

### 4.17 Organization, Users and Settings
- 🟡 Company profile, user list and settings view.
- 🔴 **User management**: invite, edit, deactivate, change role.
- 🔴 **Roles and permissions matrix**: custom roles, per-module view / create / edit / delete / approve. Enforce it in the UI (hide or disable actions) so RBAC can be demoed.
- 🔴 **Role switcher for the demo**: switch between Owner, Site Manager, Accountant and so on, to show the permissions live.
- 🔴 Approval workflow configuration (who approves what, by amount).
- 🔴 Audit log: who did what and when.
- 🔴 Branding: logo, colours and document headers.
- 🔴 Custom fields, numbering formats (PRJ-0001) and working calendar.
- 🔴 Working settings: currency, tax, units, timezone, language and fiscal year.
- 🔴 Integrations page (mock): accounting, email, calendar and storage.

---

## 5. Cross-cutting features (apply to every module)

| Feature | Description |
|---------|-------------|
| **Comments and @mentions** | A discussion thread on any entity (project, task, invoice, unit). |
| **Attachments** | Files on any entity (mock upload). |
| **Activity / audit trail** | An "Activity" tab on every detail page. |
| **Approval engine** | One reusable approval flow for expenses, POs, change orders, leave and contracts. |
| **Status workflows** | Defined transitions per entity, with guards (e.g. a project cannot complete with open tasks). |
| **Bulk actions** | Multi-select, then change status, assign, delete or export. |
| **Saved views and filters** | Per user, per list. |
| **Tags and custom fields** | Admin-configurable. |
| **Print / PDF views** | Invoices, reports, payslips, contracts. |
| **Import / export** | CSV import with a mapping preview, and CSV or Excel export. |
| **Keyboard shortcuts** | `/` for search, `c` for create, and so on. |
| **Empty, loading and error states** | Consistent across all pages. |
| **Undo** | A toast action after delete. |
| **Dark / light theme** | 🟢 Exists. Verify all new screens. |
| **Responsive and mobile** | Site staff will use phones. Check every screen at mobile width. |
| **Accessibility** | Keyboard navigation, focus states, ARIA labels, contrast. |

---

## 6. Larger features worth considering later

- **Mobile / PWA site app**: daily log, photo upload, clock in/out and snag capture, with offline mode.
- **Client portal**: progress photos, milestones, invoices, documents and chat.
- **Vendor / subcontractor portal**.
- **BIM / drawing viewer**: 2D PDF markup first, 3D later.
- **AI assistant**: summarise a project, draft a report, flag budget risks and answer questions over the data.
- **Procurement marketplace** and price benchmarking.
- **ESG / sustainability tracking**: carbon, waste and energy.
- **Integrations**: accounting (Xero, QuickBooks, SAP), email and calendar, e-signature, payment gateways, WhatsApp.
- **Analytics**: portfolio-level KPIs across countries and entities.
- **Public marketing pages**: property listings and a lead-capture form feeding the sales pipeline.

---

## 7. Suggested build order (frontend + mock data)

**Phase 0: Foundation (1–2 weeks)**
F1–F10: store, persistence, CRUD kit, forms standard, toasts, table upgrades, command palette. Add a **role switcher** and the **settings for currency, units and timezone**.

**Phase 1: Make existing modules interactive**
Full CRUD for sites, workers, teams, clients, vendors, materials and properties. Wire up the dashboard quick actions and make the dashboard derived. Make notifications and settings functional.

**Phase 2: The CRM and sales heart**
Client activity timeline and follow-ups, lead and sales pipeline (Kanban), booking → payment schedule flow, and the rental lease lifecycle.

**Phase 3: Money**
Budget with cost codes, invoices and progress claims, payables and receivables, payment recording, approvals, and the real report catalogue with exports.

**Phase 4: Construction depth**
Gantt and phases, change orders, RFIs, site diary, snagging with photos, safety, procurement workflow and tendering.

**Phase 5: International and polish**
Multi-currency, entities, tax rules, i18n, permissions matrix enforced across the UI, audit log, and mobile and accessibility passes.

**Then:** replace the repository layer with a real backend (auth, database, file storage).

---

## 8. Quick wins (high impact, low effort)

1. Global store plus persistence, so edits stick everywhere.
2. Notification bell with unread count, in the top bar.
3. Command palette search across all entities.
4. Delete / archive on everything, with an undo toast.
5. Dashboard quick actions opening real dialogs.
6. Make the settings toggles real (they're currently fake).
7. Working report types, with CSV export.
8. A role switcher that hides or disables actions.
9. Client activity timeline (calls, notes, follow-ups).
10. A sales pipeline Kanban, reusing the existing drag-and-drop hook.

---

## 9. Open questions to decide

1. Which regions come first? This drives tax, compliance and language priorities.
2. Is the core user an internal team only, or do clients, tenants and vendors get portals too?
3. Developer-sales focus or contractor focus? The two weigh sales and BOQ / site operations differently.
4. How much accounting should the CRM own versus export to Xero or QuickBooks?
5. Is offline site use (mobile) a requirement?
6. Which standards or reports must it match (e.g. AIA pay applications, FIDIC-style contracts)?
