import type { DocModule } from "../types"

export const admin: DocModule = {
  id: "admin",
  title: "Admin: reports, notifications, organization",
  icon: "RiSettings3Line",
  summary:
    "Run live reports, stay on top of generated alerts, and control how the whole app looks, formats and who can do what.",
  overview: [
    {
      heading: "What is in this module",
      bullets: [
        "Reports: nine live reports built from your sites, finances, sales, rentals, workforce, stock and vendors, with filters, charts, CSV download and a print/PDF view. You can save a report with its filters and set up mock schedules.",
        "Notifications: one feed that merges stored notifications with alerts the app generates from your data (overdue tasks and payments, low stock, expiring contracts and certifications, pending approvals).",
        "Organization: company profile, legal entities, branding, users, the roles and permissions matrix, approval rules, the audit log, regional and tax settings, and mock integrations. It is split into tabs: Company, Users, Roles, Approvals, Audit log, Settings, Integrations.",
      ],
    },
    {
      heading: "How the parts connect",
      bullets: [
        "Organization > Settings drives how reports show money (base currency and the FX table) and dates (date format and timezone). Reports also use the Branding header and footer on the print view.",
        "Organization > Settings > Notification channels and the Generated alerts switch decide which notifications appear in the Notifications page.",
        "Organization > Roles decides which sidebar items, buttons and actions each role gets across the whole app, including Reports, Notifications and Organization itself.",
        "Exporting or printing a report, and every change made in Organization or on saved and scheduled reports, is written to the Audit log.",
      ],
    },
    {
      heading: "Demo behaviour that applies everywhere",
      bullets: [
        "This is a frontend demo. Everything you add or change is saved in your own browser only (local storage). Nothing is sent to a server, and nothing is emailed.",
        "The role switcher in the top bar changes which role you are viewing the app as, so you can see what each role is allowed to do.",
        "Reset demo data (Organization > Settings) puts every module and every setting back to the original sample data.",
      ],
      note: {
        tone: "info",
        text: "Not built: a safety report, a custom report builder, Excel (.xlsx) export, and custom roles. Only the seven built-in roles exist, and their permissions can be edited.",
      },
    },
  ],
  pages: [
    {
      id: "reports",
      title: "Reports",
      route: "/reports",
      summary:
        "The report catalogue, plus your saved reports and mock scheduled reports. Pick a report to open it with live numbers.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Browse the nine reports as cards. Each card shows the category, a description and an Open report link.",
            "Search reports by name or description.",
            "Filter the catalogue by category: Projects, Finance, Commercial or Operations.",
            "Switch between three tabs: Catalogue, Saved and Scheduled. Each tab shows a count.",
            "Open a saved report with its filters already applied.",
            "Create, edit, switch on or off, and delete scheduled reports.",
          ],
        },
        {
          heading: "The catalogue",
          bullets: [
            "Projects: Project status.",
            "Finance: Budget vs actual, Cash flow, Payables and receivables ageing.",
            "Commercial: Sales performance, Occupancy and rent roll.",
            "Operations: Worker attendance and payroll, Inventory valuation, Vendor performance.",
            "Each report is described in detail on its own page (see the Report viewer page).",
          ],
        },
        {
          heading: "Saved reports",
          bullets: [
            "A saved report stores the report type and the filters you had set. It does not store the numbers, so it always opens with live data.",
            "Columns: Report (a link that opens the report with its filters), Type, Filters (a short summary such as dates, site and project, or No filters) and Saved (date). Sort by name, type or saved date.",
            "Delete is in the row menu. You are asked to confirm, and there is an Undo after deleting.",
            "A sample saved report, Q1 budget review (Budget vs actual, 1 Jan to 31 Mar 2025), is included.",
          ],
        },
        {
          heading: "Scheduled reports",
          bullets: [
            "Columns: Schedule (name and report), Frequency, Format (PDF or CSV), Recipients, Last run (or Never) and an Active switch. Sort by name, frequency, last run or active.",
            "The Active switch turns a schedule on or off. It needs edit permission on Reports.",
            "New schedule (or Schedule a report on the Catalogue tab) opens the schedule form. Row menu: Edit and Delete.",
            "Two sample schedules are included: Monday project digest and Month-end ageing.",
          ],
          note: {
            tone: "warning",
            text: "Schedules are a demo. Nothing is generated or emailed, and Last run is never updated by the app.",
          },
        },
        {
          heading: "How to schedule a report",
          steps: [
            "Choose Schedule a report (Catalogue tab) or New schedule (Scheduled tab).",
            "Enter a Name (at least 2 characters).",
            "Pick the Report from the nine report types.",
            "Choose Frequency: Daily, Weekly (Mondays) or Monthly (1st).",
            "Choose Format: PDF or CSV.",
            "Enter Recipients as email addresses separated by commas, semicolons or spaces. At least one is required and every address must look like a valid email, otherwise you see: Use valid email addresses separated by commas.",
            "Save. A new schedule starts as active.",
          ],
        },
        {
          heading: "Permissions",
          bullets: [
            "Schedule a report, New schedule and Save need create permission on Reports.",
            "Editing a schedule and the Active switch need edit permission. Deleting needs delete permission.",
            "By default Owner, Admin and Accountant can do all of this. Other roles can view reports and download or print them, depending on the matrix in Organization > Roles.",
          ],
        },
        {
          heading: "On mobile",
          bullets: [
            "Cards stack in one column on phones, two on tablets and three on large screens.",
            "The tabs scroll sideways if they do not fit.",
            "Search and the category filter stack above the cards.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "There is no custom report builder. You choose from the nine built-in reports and adjust the filters.",
            "There is no safety report yet.",
            "There is no Excel (.xlsx) export. CSV and print/PDF are available.",
            "Scheduling is mock only.",
          ],
        },
      ],
    },
    {
      id: "report-viewer",
      title: "Report viewer",
      route: "/reports/[reportType]",
      summary:
        "Opens one report with filters, summary numbers, a chart and a sortable detail table. You can save it, schedule it, download CSV or print it as PDF.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Filter by date range, site and project. Filters that do not change a given report are disabled (see each report below).",
            "Read the summary numbers at the top and the Overview chart.",
            "Search the Details table, sort any column and page through rows (10 per page).",
            "Save the report with its filters, or schedule it. Both need create permission on Reports.",
            "Download the table as CSV, or open a print-ready page (Print / PDF).",
            "Clear filters returns to all dates, all sites and all projects.",
            "If you opened it from the Saved tab, the saved filters are applied first. Changing any filter overrides them for this visit only; the saved report itself is not changed.",
            "An unknown address under /reports shows Report not found with a link back to All reports.",
          ],
        },
        {
          heading: "Filters",
          bullets: [
            "Date range: pick a start and end date. Without one the report covers all dates.",
            "Site: lists your sites. Choosing a site clears the project filter.",
            "Project: lists projects, limited to the chosen site when a site is set.",
            "A line under the filters summarises what is applied, for example: All dates, All sites, All projects, SGD.",
            "Some reports show an explanatory note under the filters (for example the cash flow site note, or the ageing as-of date).",
          ],
        },
        {
          heading: "Money, dates and formatting",
          bullets: [
            "All amounts are converted from the stored currency (SGD) into the base currency chosen in Organization > Settings, using the FX table there. Change the base currency or a rate and the report updates.",
            "Money in the table, summary and chart tooltips uses the base currency symbol. Date columns follow your chosen date format.",
            "Percent columns show a % sign; counts use thousands separators.",
            "The chart axis uses short numbers such as 1.2M.",
          ],
        },
        {
          heading: "Download CSV and Print / PDF",
          bullets: [
            "CSV downloads the rows currently in the table, so a search you typed is respected. The file is named report-slug and today's date, for example cash-flow-2026-11-24.csv. Money and dates are exported as raw values (money in the base currency, with no symbol), not as formatted text.",
            "The CSV opens cleanly in Excel (UTF-8 with a byte order mark). The button is disabled when there are no rows.",
            "Print / PDF opens a new tab with a clean page: your Document header from Organization > Branding at the top, the report title, the filter summary, the summary numbers, the table and your Document footer. The print dialog opens automatically; choose Save as PDF to make a PDF.",
            "If the browser blocks the new tab you see: Allow pop-ups to open the print view.",
            "Both actions are recorded in the Audit log with action Export (Exported ... as CSV, Printed ...).",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "Anyone who can see Reports can download CSV and print. Save and Schedule need create permission.",
            "On phones the action buttons wrap, filters stack full-width, summary numbers show two per row, and the table scrolls sideways.",
          ],
        },
        {
          heading: "Report: Project status",
          body: "Slug: project-status. Category: Projects. Filters: date, site, project.",
          bullets: [
            "What it shows: progress, budget burn and schedule for each project.",
            "Date filter: keeps projects whose expected end date is on or after the From date and whose start date is on or before the To date (that is, projects active in the window).",
            "Summary numbers: Projects (count), Average progress (mean of project progress, rounded), Total budget, Budget used (total spent / total budget, as a percentage).",
            "Chart: bar chart of Progress % and Budget used % for up to the first 12 projects.",
            "Columns: Project, Site, Status, Progress, Budget, Spent, Remaining (budget minus spent), Start, Due.",
          ],
        },
        {
          heading: "Report: Budget vs actual",
          body: "Slug: budget-vs-actual. Category: Finance. Filters: date, site (no project filter).",
          bullets: [
            "What it shows: allocated budget against spend for each site.",
            "Summary numbers: Total budget, Actual spend, Remaining (budget minus actual), Utilisation (actual / budget as a percentage).",
            "Chart: bar chart of Budget and Actual per site.",
            "Columns: Site, Budget, Actual, Variance (budget minus actual), Utilisation, Expenses in period.",
            "Important: Budget, Actual, Variance and Utilisation are the site totals and do not change with the date range. Only the Expenses in period column uses the date filter (sum of expenses for that site dated inside the range).",
          ],
        },
        {
          heading: "Report: Cash flow",
          body: "Slug: cash-flow. Category: Finance. Filters: date, site (no project filter).",
          bullets: [
            "What it shows: money in and out by month.",
            "Cash in: paid client billing (by issue month), paid rent (by paid date) and paid instalments (by paid date).",
            "Cash out: expenses (by date), paid vendor payments (by paid date) and paid payroll (counted in the middle of its month).",
            "Net = cash in minus cash out for the month. Cumulative = running total of net from the first month shown.",
            "Summary numbers: Cash in, Cash out, Net cash flow, Months covered.",
            "Chart: bar chart of Cash in and Cash out per month.",
            "Columns: Month, Cash in, Cash out, Net, Cumulative.",
            "When a site is selected, rent, instalments, vendor payments and payroll are left out because they are not tracked per site. A note says so, and only billing and expenses for that site remain.",
          ],
        },
        {
          heading: "Report: Payables and receivables ageing",
          body: "Slug: ageing. Category: Finance. Filters: date only.",
          bullets: [
            "What it shows: every unpaid, uncancelled item grouped by how late it is.",
            "Receivables: client invoices, rent payments and instalments. Payables: vendor payments.",
            "Date filter: the From date hides items due before it. The To date sets the as-of date used to age items. With no To date, the as-of date is the latest date in your records, but never later than today. A note under the filters states the as-of date.",
            "Days overdue = as-of date minus due date, never below 0. Buckets: Not yet due, 1-30 days, 31-60 days, 61-90 days, 90+ days.",
            "Summary numbers: Receivables (total), Payables (total), Overdue total (everything past due), Open items (count).",
            "Chart: bar chart of receivables and payables per bucket.",
            "Columns: Type, Party, Reference, Due, Days overdue, Bucket, Amount. Rows are sorted with the most overdue first.",
          ],
        },
        {
          heading: "Report: Sales performance",
          body: "Slug: sales-performance. Category: Commercial. Filters: date, site.",
          bullets: [
            "What it shows: bookings, down payments and instalment collection.",
            "Date filter applies to the booking date.",
            "Collected for a booking = down payment + paid instalments for that booking. Outstanding = price minus collected (never below 0).",
            "Summary numbers: Bookings (count), Booked value (sum of prices), Collected, Units sold or booked (share of all property units that are Sold or Booked; this one ignores the filters).",
            "Chart: bar chart of booked value by booking month.",
            "Columns: Booking, Buyer, Unit, Site, Date, Price, Collected, Outstanding, Status.",
          ],
        },
        {
          heading: "Report: Occupancy and rent roll",
          body: "Slug: occupancy. Category: Commercial. Filters: site only (no date filter).",
          bullets: [
            "What it shows: how many units are rented and how rent is collected for each lease.",
            "Summary numbers: Occupancy (rented units / all units in scope), Monthly rent roll (sum of monthly rent for active leases), Rent collected (paid rent / paid plus open rent), Leases ending in 90 days (active leases ending within 90 days of today).",
            "Chart: pie chart of units by status (Available, Booked, Sold, Rented and so on; empty statuses are left out).",
            "Columns: Tenant, Unit, Site, Lease ends, Monthly rent, Collected, Outstanding, Lease (status). Collected and Outstanding add up the tenant's rent payments.",
          ],
        },
        {
          heading: "Report: Worker attendance and payroll",
          body: "Slug: workforce. Category: Operations. Filters: date, site, project.",
          bullets: [
            "What it shows: attendance and payroll per worker. Site and project filters match the worker's current site and project.",
            "Attendance = days present / total days across the worker's attendance records, as a percentage.",
            "Date filter limits payroll rows to months inside the range (each month counted on the 15th). Attendance is not date-filtered.",
            "Days paid = work days across the selected payroll months. Payroll = total pay. Pending pay = total pay for payroll that is not yet paid.",
            "Summary numbers: Workers, Average attendance, Payroll total, Payroll pending.",
            "Chart: line chart of attendance rate by month across the listed workers.",
            "Columns: Worker, Role, Site, Attendance, Days paid, Payroll, Pending pay.",
          ],
        },
        {
          heading: "Report: Inventory valuation",
          body: "Slug: inventory. Category: Operations. Filters: site only.",
          bullets: [
            "What it shows: the value of stock held, by category, and which items are low.",
            "Value = stock x unit price. Status is Low stock when stock is below the minimum, otherwise OK.",
            "Summary numbers: Items, Stock value, Low stock items, Categories.",
            "Chart: bar chart of stock value by category.",
            "Columns: Material, Category, Site, Stock, Minimum, Unit price, Value, Status.",
          ],
        },
        {
          heading: "Report: Vendor performance",
          body: "Slug: vendor-performance. Category: Operations. Filters: site only.",
          bullets: [
            "What it shows: how each vendor is rated, how much work they hold, what you have paid and whether you pay on time.",
            "Contracts and payments are matched to a vendor by name (a match when one name contains the other). Choosing a site shows only vendors with a contract at that site.",
            "On-time payments = paid payments made on or before their due date / all paid payments. Completion = projects completed / total contracts for the vendor. Open = unpaid, uncancelled payments.",
            "Summary numbers: Vendors, Average rating, Contract value, Open payables.",
            "Chart: bar chart of contract value for the top 8 vendors.",
            "Columns: Vendor, Trade, Rating, Contracts, Contract value, Paid, Open, On-time payments, Completion.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Reports read live data, so numbers change as you edit other modules.",
            "The chart and summary numbers follow the filters but not the search box. The search box only narrows the Details table and CSV.",
            "A chart with no data shows: No data for these filters. Widen the date range or clear the filters.",
            "Reports are views of your data; they cannot be edited, and there is no custom column or grouping option.",
          ],
        },
      ],
    },
    {
      id: "notifications",
      title: "Notifications",
      route: "/notifications",
      summary:
        "One feed of notifications: stored ones plus alerts the app generates automatically from your data. Read, filter, search and set preferences.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See four totals: Total, Unread, Alerts and Payments.",
            "Search by title or message.",
            "Filter with tabs: All, Unread, Tasks, Payments, Approvals, Alerts and Updates. Each tab shows a count.",
            "Mark one item read or unread with the envelope button. Opening its Open link also marks it read.",
            "Delete one item with the bin button.",
            "Mark all read. The button is disabled when nothing is unread.",
            "Open Preferences to choose which types of notification you get and where.",
            "Page through the list, 8 items per page. Items are sorted newest first.",
          ],
        },
        {
          heading: "What each item shows",
          bullets: [
            "A coloured dot for unread items, the title, a type chip (Task, Payment, Approval, Alert or Update) and an Auto chip for generated alerts.",
            "The message, how long ago it happened (for example 3d ago, shown for the last 60 days) and the date in your chosen date format.",
            "High severity alerts show a rose-coloured icon.",
            "An Open link goes to the related module when there is one.",
          ],
        },
        {
          heading: "Generated alerts (Auto)",
          body: "These are built from your live data every time you open the page, so they appear, disappear and change when the data changes. Up to 6 of the most recent are kept per group.",
          bullets: [
            "Task overdue (type Task, high): a task that is not Done and whose due date has passed. Opens Tasks.",
            "Low stock (type Alert, medium): a material whose stock is below its minimum stock. Opens Materials.",
            "Invoice overdue (type Payment, high): client billing with status Overdue. Opens Budget.",
            "Vendor payment overdue (type Payment, high): a vendor payment with status Overdue. Opens Vendors.",
            "Rent overdue (type Payment, high): a rent payment with status Overdue. Opens Rentals.",
            "Installment overdue (type Payment, medium): a sales instalment with status Overdue. Opens Sales.",
            "Contract expiring or Contract expired (type Alert): an active vendor contract that ends within 30 days (medium) or has already ended (high). Opens Vendors.",
            "Certification expiring or Certification expired (type Alert): an active worker certification that expires within 60 days (medium) or already has (high). Opens Workers.",
            "Approval needed (type Approval, medium): an approval request still pending. Opens Tasks.",
          ],
          note: {
            tone: "info",
            text: "The 30-day and 60-day thresholds are fixed. They cannot be changed in settings.",
          },
        },
        {
          heading: "Read, unread and delete",
          bullets: [
            "Stored notifications keep their read state on the notification itself.",
            "Generated alerts keep read and dismissed state separately in your browser, because they are re-created from data each time.",
            "Deleting a stored notification can be undone. Deleting a generated alert shows Alert dismissed with an Undo button.",
            "A dismissed alert stays hidden even if the cause is still there. Undo is the only way to bring it back on this page.",
          ],
        },
        {
          heading: "How to set notification preferences",
          steps: [
            "Choose Preferences at the top right of the page.",
            "Use Generate alerts from my data to switch all generated alerts on or off.",
            "For each type (Tasks, Payments, Approvals, Alerts, Updates) switch In app and Email on or off.",
            "Choose Done. Changes apply immediately.",
          ],
          bullets: [
            "In app off for a type removes that type from the feed completely, both stored and generated, and from the counts.",
            "Email switches are saved but no email is ever sent (demo).",
            "The same settings appear in Organization > Settings (Notification channels and the Generated alerts switch).",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "Notifications is visible to every role that has view access to the Notifications module. By default that is everyone.",
            "On phones the totals show two per row, the filter tabs scroll sideways and each item keeps its buttons on the right.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The bell in the top bar counts and lists stored notifications only. It does not include generated alerts, so its unread number can be lower than the one on this page.",
            "Email and SMS delivery are not built. Those switches are saved preferences only.",
            "There is no way to create a notification by hand from this page.",
            "Alerts do not use the Fiscal year, Working calendar or Timezone settings. Due dates are compared with the time on your device.",
          ],
        },
      ],
    },
    {
      id: "organization",
      title: "Organization: company",
      route: "/organization",
      summary:
        "The Company tab: your company profile, legal entities and branding. The tabs across the top lead to the other organization pages.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Read and edit the company profile.",
            "Add, edit and delete legal entities.",
            "Change the logo text, accent colour and document header and footer, with a live document preview.",
            "Move between Company, Users, Roles, Approvals, Audit log, Settings and Integrations using the tabs at the top (they scroll sideways on a phone).",
          ],
        },
        {
          heading: "Company profile",
          bullets: [
            "Shows an avatar with the logo text, the company name and website, then Registration no., Email, Phone, Website, Established, Employees and Address.",
            "Edit profile opens a form. It needs edit permission on Organization.",
            "Fields and checks: Company name (2+ characters), Address (2+), Email (valid email), Phone (5+ characters), Website (free text, optional), Registration no. (required), Established (year between 1800 and 2100), Employees (0 or more).",
            "Saving is recorded in the Audit log as an update to Company.",
          ],
        },
        {
          heading: "Legal entities",
          body: "Subsidiaries and branches, each with its own country, currency, tax ID and fiscal year. Three samples are included (Singapore, UAE and India).",
          bullets: [
            "Columns: Entity (name and registration number), Country, Currency, Tax ID, Fiscal year starts (month name) and Status (Active or Dormant). Sort by entity, country, currency or status.",
            "Add entity needs create permission. Row menu: Edit (edit permission) and Delete (delete permission, with confirmation and Undo).",
            "Fields: Entity name (2+ characters), Country (2+), Currency (one of SGD, USD, EUR, GBP, AED, INR, AUD, MYR, JPY), Tax ID (required), Registration no. (optional), Fiscal year starts (a month), Status (Active or Dormant).",
            "Create, update and delete are written to the Audit log.",
          ],
          note: {
            tone: "info",
            text: "Legal entities are records only. Their currency and fiscal year do not change how other modules display or calculate amounts.",
          },
        },
        {
          heading: "Branding",
          bullets: [
            "Logo text: up to two letters, shown in place of a logo (avatar on this page and the document preview). It is saved in capitals.",
            "Accent colour: Blue, Teal, Emerald, Purple, Pink or Orange. Choosing one recolours the accent colour used across the app straight away, and logs a Branding update in the Audit log.",
            "Document header and Document footer: free text used at the top and bottom of printed reports (Print / PDF). Edits apply as you type.",
            "A document preview shows the header, a sample body and the footer.",
            "All branding fields are disabled without edit permission on Organization.",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "By default only Owner and Admin can edit Organization. Other roles can view it; roles with no view access (such as Client) do not see Organization in the sidebar.",
            "On phones the panels stack, the profile details show in one column and the entity table scrolls sideways.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The company name and details are not yet printed on invoices or reports. Only the Document header and footer are used, on the report print view.",
            "Uploading an image logo is not built. The logo is two letters.",
            "The per-field Branding edits are not individually logged, except the accent colour.",
          ],
        },
      ],
    },
    {
      id: "organization-users",
      title: "Organization: users",
      route: "/organization/users",
      summary: "Invite teammates, edit them, change roles, deactivate or reactivate access, and remove users.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See everyone with access: avatar, name, email, role, department, status (Active or Inactive) and last active date.",
            "Search by name, email or department.",
            "Filter by role (all seven roles) and by status (Any status, Active, Inactive).",
            "Sort by user, role, department, status or last active.",
            "Invite a user, edit a user, change a role in place, deactivate or reactivate, and delete.",
          ],
        },
        {
          heading: "How to invite a user",
          steps: [
            "Choose Invite user (needs create permission on Organization).",
            "Enter Full name (2+ characters) and a valid Email.",
            "Choose a Role. Owner is not offered for new users.",
            "Enter a Department (required).",
            "Choose Send invite. The person is added as Active, with last active set to today, and a toast says Invitation sent to the email address.",
          ],
          note: { tone: "info", text: "No email is sent. The invitation is a demo." },
        },
        {
          heading: "How to change a role",
          steps: [
            "Find the user in the Role column. If you have edit permission, the role is a drop-down for everyone except the Owner.",
            "Pick the new role. It saves immediately.",
            "The change is logged as: Changed role of NAME from OLD to NEW.",
          ],
          bullets: [
            "What the role allows is defined on the Roles page.",
            "The Owner role cannot be changed here. Without edit permission the role shows as a plain badge.",
          ],
        },
        {
          heading: "How to edit, deactivate or remove",
          steps: [
            "Open the row menu on the user.",
            "Edit: change name, email, role and department. The avatar initials are re-created from the name.",
            "Deactivate or Reactivate: switches the status between Active and Inactive. Not available for the Owner.",
            "Delete: asks for confirmation, then removes the user with an Undo. Not available for the Owner and needs delete permission.",
          ],
        },
        {
          heading: "Audit log entries",
          bullets: [
            "Invited NAME as ROLE, Edited NAME, Changed role of ..., Deactivated or Reactivated NAME, Removed NAME. All recorded under the entity User.",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "Viewing needs view on Organization. Invite needs create, edit and role changes need edit, delete needs delete.",
            "The search box and two filters stack on phones and the table scrolls sideways.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Users are demo records. Making someone inactive or changing their role does not sign anyone out, and you do not sign in as these users.",
            "Instead, the top-bar role switcher decides which role you act as. The Audit log names the actor as the first active user with that role.",
            "There is no password, two-factor or bulk invite.",
          ],
        },
      ],
    },
    {
      id: "organization-roles",
      title: "Organization: roles and permissions",
      route: "/organization/roles",
      summary:
        "A matrix of what each role can do in each module. Changes are enforced across the app straight away.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Choose one of the seven roles: Owner, Admin, Site Manager, Team Lead, Worker, Accountant, Client.",
            "Tick or untick View, Create, Edit, Delete and Approve for each of 18 modules: Dashboard, Sites, Projects, Map, Team, Workers, Materials, Budget, Vendors, Documents, Tasks, Properties, Sales, Rentals, Clients, Reports, Notifications and Organization.",
            "View app as this role: switches your demo role to the selected one so you can test the result.",
            "Reset role: puts the selected role back to the built-in defaults.",
          ],
        },
        {
          heading: "How to change what a role can do",
          steps: [
            "Pick the role at the top.",
            "Tick or untick the boxes. Each change saves immediately and is logged (for example: Site Manager: revoked delete on budget).",
            "Choose View app as this role and check the sidebar and buttons.",
            "Use Reset role to undo your changes for that role.",
          ],
          bullets: [
            "Anything beyond View needs View. Ticking Create, Edit, Delete or Approve also ticks View. Unticking View clears all the other actions for that module.",
            "The Owner row is locked and always has full access.",
            "Without edit permission on Organization the matrix is read-only, with a message saying so.",
          ],
        },
        {
          heading: "Built-in defaults",
          bullets: [
            "Owner and Admin: everything, in every module.",
            "Site Manager: full access to field modules (Sites, Projects, Map, Team, Workers, Materials, Documents, Tasks); view only elsewhere.",
            "Team Lead: view, create and edit in field modules; view only elsewhere. No create or edit in Properties, Sales, Rentals or Clients.",
            "Worker: view everything, plus view, create and edit on Tasks. View only on Properties, Sales, Rentals and Clients.",
            "Accountant: full access to Budget, Vendors and Reports; view only elsewhere.",
            "Client: view only on Dashboard, Projects, Documents and Notifications. Nothing else.",
            "Organization: only Owner and Admin can do more than view. For everyone else Organization is view only (or hidden if their role has no view).",
          ],
        },
        {
          heading: "How it affects the whole UI",
          bullets: [
            "Sidebar and command menu (search palette): a module only appears if the current role has View on it. The command menu also lists quick create actions only for modules where the role has Create.",
            "Buttons such as Add, Edit, Delete and Approve are hidden or disabled across modules when the current role lacks Create, Edit, Delete or Approve.",
            "Examples in this module: report Save and Schedule need Reports create; the schedule Active switch needs Reports edit; every edit on Organization pages needs Organization edit.",
            "The matrix is saved in your browser. Reset demo data clears it back to the defaults.",
          ],
          note: {
            tone: "warning",
            text: "Permissions hide and disable controls inside the app. They do not block someone who types a page address directly, and there is no server enforcement in this demo.",
          },
        },
        {
          heading: "Mobile",
          bullets: [
            "Role pills wrap. On phones the action headings shorten to three letters (Vie, Cre, Edi, Del, App) so the five columns fit.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Custom roles are not built. You can edit the seven roles but not add, rename or delete one.",
            "Permissions are per module, not per record or per site.",
            "Approve is stored per module. Which approver role handles which request is set under Approvals.",
          ],
        },
      ],
    },
    {
      id: "organization-approvals",
      title: "Organization: approvals",
      route: "/organization/approvals",
      summary:
        "Approval rules that route a request to an approver role based on its amount. The first matching active rule applies.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See each rule: name and what it applies to, amount range, approver, second approver and an Active switch.",
            "Add, edit and delete rules, and switch each on or off.",
            "Sort by rule, amount range, or active. Rules start sorted by amount, lowest first.",
          ],
        },
        {
          heading: "How to add a rule",
          steps: [
            "Choose Add rule (needs create permission on Organization).",
            "Enter a Rule name (2+ characters).",
            "Choose Applies to: Expenses, Purchase orders, Change orders, Leave requests or Vendor contracts.",
            "Enter From amount (0 or more) and optionally Up to amount. Leave Up to amount empty for no upper limit. If set, it must be above From amount, otherwise you see: Upper limit must be above the lower limit.",
            "Choose an Approver role, and optionally a Second approver role (None by default).",
            "Leave Rule is active on, then save.",
          ],
        },
        {
          heading: "Sample rules",
          bullets: [
            "Small expenses: 0 to 5,000, approved by Site Manager.",
            "Mid-size expenses: 5,000 to 50,000, approved by Accountant.",
            "Large expenses: over 50,000, approved by Admin with Owner as second approver.",
            "More samples cover other request types.",
          ],
        },
        {
          heading: "Amounts",
          bullets: [
            "Amounts in the table are shown in your base currency (converted from SGD with the FX table in Settings).",
            "The amounts you type in the form are saved as typed (treated as SGD). They are not converted from the base currency, so the table can look different from what you typed when the base currency is not SGD.",
          ],
        },
        {
          heading: "Audit log entries",
          bullets: [
            "Added RULE, Edited RULE, Removed RULE, and Enabled or Disabled RULE (from the Active switch), all under Approval rule.",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "Add needs create, edit and the Active switch need edit, delete needs delete (with confirmation and Undo).",
            "The table scrolls sideways on phones.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The rules are a configuration list. The approval queue on the Tasks module does not yet read these rules to decide who sees a request, and rules do not stop anything from being submitted.",
            "With no rules the page says: Without rules every request is approved automatically. This is the intended design, not yet enforced.",
          ],
        },
      ],
    },
    {
      id: "organization-audit",
      title: "Organization: audit log",
      route: "/organization/audit",
      summary: "A searchable record of who did what and when, newest first.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Read entries with columns When, Who (name and role), Action, Entity and Detail.",
            "Search by who, entity or detail text.",
            "Filter by action (Create, Update, Delete, Approve, Export) and by entity (the list is built from entries that exist).",
            "Sort by when, who, action or entity. The default is newest first. Pages show 10 entries.",
            "Export CSV downloads the entries that match your current search and filters, with the columns When (as a raw timestamp), Who, Role, Action, Entity and Detail. It is disabled when nothing matches. Exporting the audit log itself is not logged.",
          ],
        },
        {
          heading: "What gets logged",
          body: "Every entry records the time, the actor (the first active user with your current demo role, or the role name if none), their role, an action word, the type of record and a short description. These actions write entries today:",
          bullets: [
            "Reports: Export (Exported NAME as CSV, Printed NAME), Create Saved report, Create or Update Scheduled report.",
            "Organization company: Update Company profile; Create, Update and Delete Legal entity; Update Branding (accent colour).",
            "Users: Create (invite), Update (edit, role change, deactivate, reactivate) and Delete.",
            "Permissions: each granted or revoked permission, and each role reset.",
            "Approval rules: Create, Update (including enable and disable) and Delete.",
            "Settings: Update Settings for each of Base currency, Units, Timezone, Date format and Fiscal year.",
            "Integrations: Update Integration (Connected NAME, Disconnected NAME).",
          ],
        },
        {
          heading: "What is not logged",
          bullets: [
            "Changes made in other modules (projects, sites, budget, tasks, sales and so on) do not write audit entries yet, even though the log supports it.",
            "Settings changes other than the five above are not logged: Tax, Exchange rates, Working calendar, Numbering, Preferences, Notification channels, and Reset demo data. Deleting a saved report or schedule is also not logged.",
            "Branding text edits (logo text, header, footer) are not logged, only the accent colour.",
          ],
        },
        {
          heading: "Retention and display",
          bullets: [
            "The log keeps the 300 most recent entries and removes older ones.",
            "Sample entries are included to start with. Times are shown in your chosen timezone and date format.",
            "Entries are saved in your browser and cleared by Reset demo data.",
            "The log is read-only: entries cannot be edited or deleted.",
          ],
        },
        {
          heading: "Permissions and mobile",
          bullets: [
            "Anyone with view access to Organization can read the log. There is no extra permission for export.",
            "Search and filters stack on phones and the table scrolls sideways.",
          ],
        },
      ],
    },
    {
      id: "organization-settings",
      title: "Organization: settings",
      route: "/organization/settings",
      summary:
        "Regional options (currency, units, timezone, date format, fiscal year), tax, exchange rates, working calendar, numbering, preferences, notification channels and a reset for demo data.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Regional: Base currency, Units, Timezone, Date format, Language (English only for now) and Fiscal year starts.",
            "A Preview line shows the effect of your choices: a money amount, a date, a date with time and an area.",
            "Tax: Tax name and Rate.",
            "Exchange rates: edit the rate for each currency against 1 SGD.",
            "Working calendar: working days and start and end time.",
            "Numbering: formats for projects, invoices and purchase orders.",
            "Preferences: seven on/off switches.",
            "Notification channels: In app and Email switches for each notification type.",
            "Demo data: Reset demo data.",
            "All inputs are disabled without edit permission on Organization.",
          ],
        },
        {
          heading: "Regional fields",
          bullets: [
            "Base currency: SGD, USD, EUR, GBP, AED, INR, AUD, MYR or JPY. Amounts are stored in SGD and shown converted into this currency. Default SGD.",
            "Units: Metric (m2, kg) or Imperial (sq ft, lb). Areas are stored in square feet and weights in kilograms. Default Metric.",
            "Timezone: Asia/Singapore (default), Asia/Dubai, Asia/Kolkata, Asia/Tokyo, Europe/London, Europe/Berlin, America/New_York, America/Los_Angeles, Australia/Sydney or UTC.",
            "Date format: 31 Mar 2025 (default), 31/03/2025, 03/31/2025 or 2025-03-31.",
            "Fiscal year starts: any month. Default January.",
            "Changes save immediately, show a toast, and are recorded in the Audit log.",
          ],
        },
        {
          heading: "How the settings are calculated",
          bullets: [
            "Money: shown amount = stored SGD amount / (rate of SGD, which is 1) x rate of the base currency. For a record in another currency: amount / rate of that currency x rate of the base currency.",
            "Example with the default table: 1,000 SGD in USD is 1,000 x 0.74 = 740. JPY has no decimals. Large amounts show without cents; small ones show two decimals.",
            "Dates: a plain calendar date (for example a due date) is never shifted by timezone. A date with a time is converted into the chosen timezone, then laid out in the chosen date format. A missing date shows a dash.",
            "Area: converted at 10.7639 sq ft per m2. Metric shows one decimal place; imperial shows whole numbers. Weight uses 2.20462 lb per kg and length 3.28084 ft per m.",
          ],
        },
        {
          heading: "Exchange rates",
          bullets: [
            "One field per currency except SGD, expressed as units of that currency per 1 SGD. Defaults: USD 0.74, EUR 0.68, GBP 0.58, AED 2.72, INR 61.8, AUD 1.13, MYR 3.3, JPY 112.",
            "Rates must be above 0 (minimum 0.0001, up to four decimals). Invalid entries are ignored.",
            "The rates are mock values and are not updated automatically. Edit them to see conversions change.",
            "Rate edits are not written to the Audit log.",
          ],
        },
        {
          heading: "Tax, working calendar and numbering",
          bullets: [
            "Tax: Tax name (default GST) and Rate from 0 to 100 (default 9).",
            "Working calendar: tap day buttons Sun to Sat to switch working days (default Monday to Saturday). Start and End times default to 08:00 and 17:30.",
            "Numbering: three text patterns, with {0000} marking where the running number goes. Defaults PRJ-{0000}, INV-{0000} and PO-{0000}.",
          ],
        },
        {
          heading: "Preference toggles",
          bullets: [
            "Email notifications (on by default), SMS alerts (off), Weekly reports (on), Generated alerts (on), Compact tables (off), Auto-save drafts (on), Confirm before deleting (on).",
            "Saved on this device. Not logged in the Audit log.",
            "Generated alerts is the one that works today: it controls whether the Notifications page creates alerts from your data.",
          ],
        },
        {
          heading: "Notification channels",
          bullets: [
            "For Tasks, Payments, Approvals, Alerts and Updates, choose In app and Email. Defaults: In app on for all; Email on for Tasks, Payments and Approvals, off for Alerts and Updates.",
            "In app decides whether that type shows in the Notifications page. Email is a saved preference only.",
            "The same switches are in the Preferences window on the Notifications page.",
          ],
        },
        {
          heading: "How to reset demo data",
          steps: [
            "Scroll to the Demo data panel and choose Reset demo data.",
            "Confirm in the dialog: Reset all demo data? Everything you added or changed in this browser will be lost.",
            "The app restores every module to its sample data, clears all settings, roles and permission changes, alert read state and the audit log, and reloads the page.",
          ],
          note: { tone: "warning", text: "This cannot be undone." },
        },
        {
          heading: "Where each setting is applied today",
          bullets: [
            "Applied: all of the Reports module (money in the base currency, dates in the chosen format, print header and footer), the Organization pages (approval amounts, dates), notification dates, and the revenue chart on the dashboard.",
            "Not yet applied: most other modules still show amounts in SGD and areas as stored, with their own date style, regardless of Base currency, Units, Date format or Timezone. This includes budget, projects, sites, materials, vendors, sales, rentals, properties, clients and tasks.",
            "Not applied anywhere yet: Fiscal year, Tax name and rate, Numbering patterns, Working calendar, Language, Compact tables, Auto-save drafts, Confirm before deleting, Email, SMS and Weekly reports switches. They are saved but nothing reads them yet (Legal entities have their own separate fiscal year and currency).",
            "Branding accent colour is applied app-wide. Logo text is used on the Company page and the document preview only.",
          ],
        },
        {
          heading: "Mobile",
          bullets: [
            "Each setting row stacks its label above its control on phones. Exchange rate fields use two columns.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Settings are stored in this browser only and are shared by everyone who uses it, whichever role is selected.",
            "Language has only English.",
          ],
        },
      ],
    },
    {
      id: "organization-integrations",
      title: "Organization: integrations",
      route: "/organization/integrations",
      summary:
        "A catalogue of third-party tools you can connect or disconnect. This is a demo: no real connection is made.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See eight integrations grouped by category: Accounting (Xero, QuickBooks Online), Email (Gmail, Outlook), Calendar (Google Calendar), Messaging (Microsoft Teams) and Storage (Google Drive, Dropbox).",
            "Each card shows a description, a Connected or Not connected chip and, when connected, the account and the date it was connected.",
            "Connect a tool or disconnect one. Both need edit permission on Organization; otherwise the buttons are disabled.",
          ],
        },
        {
          heading: "How to connect",
          steps: [
            "Choose Connect on a card.",
            "Enter the Account or workspace (2+ characters), for example you@company.com.",
            "Choose Connect. The card shows as connected with that account and today's date, and a toast confirms.",
          ],
        },
        {
          heading: "How to disconnect",
          steps: [
            "Choose Disconnect on a connected card.",
            "Confirm in the dialog: Syncing will stop. You can reconnect at any time.",
            "The account and connection date are cleared.",
          ],
        },
        {
          heading: "Starting state and audit",
          bullets: [
            "QuickBooks Online and Gmail start as connected. The rest start not connected.",
            "Connect and disconnect are logged as Update Integration (Connected NAME, Disconnected NAME).",
          ],
        },
        {
          heading: "Mobile",
          bullets: ["Cards show one per row on phones, two on tablets and three on large screens."],
        },
        {
          heading: "Good to know",
          bullets: [
            "This is a mock. No data leaves your browser, nothing syncs, and connecting does not change any other module.",
            "You cannot add your own integrations, and there are no per-integration settings.",
          ],
        },
      ],
    },
  ],
}
