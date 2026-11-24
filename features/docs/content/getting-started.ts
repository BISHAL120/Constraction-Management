import type { DocModule } from "../types"

export const gettingStarted: DocModule = {
  id: "getting-started",
  title: "Getting started",
  icon: "RiBookOpenLine",
  summary:
    "What ConstruManage is, how the demo stores and resets its data, what each demo role can do, and a map of every module.",
  overview: [
    {
      heading: "What this app is",
      body: "ConstruManage is a CRM and operations workspace for a construction and real-estate developer. It covers sites and projects, crews and workers, materials, budget and billing, vendors, documents, tasks and snags, property sales and rentals, clients, reports and organization settings.\n\nIt is a front-end demo. There is no backend, no sign-in and no real user account. Everything you see comes from sample (mock) data that is stored in your own browser, so you can create, edit and delete freely and nothing leaves your machine.",
      note: {
        tone: "info",
        text: "Because data lives in your browser, each browser or device has its own copy. Clearing site data, or using a private window, brings back the original sample data.",
      },
    },
    {
      heading: "Module map",
      body: "The left sidebar groups the app into these modules. Each is documented in its own section of this guide. The sidebar only shows modules your current demo role can view.",
      bullets: [
        "Overview > Dashboard: /dashboard",
        "Core > Sites: /sites",
        "Core > Projects: /projects",
        "Core > Map: /map",
        "Core > Team: /team",
        "Core > Workers: /workers",
        "Operations > Materials: /materials (inventory, orders and vendors under /materials/inventory, /materials/orders, /materials/vendors)",
        "Operations > Budget: /budget (billing, expenses and profit-loss under /budget/billing, /budget/expenses, /budget/profit-loss)",
        "Operations > Vendors: /vendors (contracts at /vendors/contracts)",
        "Operations > Documents: /documents",
        "Operations > Tasks: /tasks (approvals at /tasks/approvals, snags at /tasks/snags)",
        "Business > Properties: /properties",
        "Business > Sales: /sales (bookings at /sales/bookings, installments at /sales/installments)",
        "Business > Rentals: /rentals",
        "CRM > Clients: /clients",
        "Management > Reports: /reports",
        "Management > Notifications: /notifications",
        "Management > Organization: /organization (users, roles, approvals, audit, integrations and settings underneath)",
      ],
      note: {
        tone: "info",
        text: "The sidebar lists 18 entries counting the Dashboard. Projects also have detail, edit, tasks and activity pages, and most list pages open a detail page when you click a record.",
      },
    },
    {
      heading: "Where to go next",
      bullets: [
        "New here? Read Quick start for a two-minute tour.",
        "Curious why a number does not change, or how to start over? Read Data and persistence.",
        "Cannot see a menu item or button? Read Roles and permissions.",
      ],
    },
  ],
  pages: [
    {
      id: "quick-start",
      title: "Quick start",
      route: "/dashboard",
      summary:
        "A short walkthrough of the first screen you land on and the handful of actions that show how the app works.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See sites, projects, workers, open tasks, billing and expenses at a glance on the Dashboard.",
            "Jump straight to anything that is overdue, low on stock or about to expire from the Needs attention panel.",
            "Create a site, worker, purchase order or expense without leaving the Dashboard, using Quick actions.",
            "Search every kind of record from anywhere with Ctrl+K (Cmd+K on Mac).",
          ],
        },
        {
          heading: "How to take the tour",
          steps: [
            "Open /dashboard. Use the 30D, 90D, YTD and All buttons at the top right to change the date range for the money figures and charts.",
            "Open the Needs attention panel and switch between Overdue tasks, Payments, Low stock and Expiring. Click any row to open the related page.",
            "In Quick actions, click Add site, fill in the dialog and save. The Active sites figure and the Sites page update straight away.",
            "Press Ctrl+K (Cmd+K on Mac), type part of a site or client name and press Enter to jump to it.",
            "Open the avatar menu at the top right and use Viewing as to switch role. Watch the sidebar and buttons change.",
            "When you are done experimenting, choose Reset demo data in the same menu to restore the original sample data.",
          ],
          note: {
            tone: "tip",
            text: "Click the bell icon to see notifications, and the moon or sun icon (or press D) to change theme.",
          },
        },
        {
          heading: "Good to know",
          bullets: [
            "Changes you make persist across page reloads in the same browser.",
            "Create and edit buttons only appear when your demo role is allowed to use them.",
            "On narrow screens the sidebar becomes a menu drawer opened from the menu button in the top bar.",
          ],
        },
      ],
    },
    {
      id: "data-and-persistence",
      title: "Data and persistence",
      route: "/organization/settings",
      summary:
        "How the demo keeps your changes in the browser, where the starting data comes from and how to reset it.",
      sections: [
        {
          heading: "How data flows",
          body: "Each kind of record (sites, projects, workers, invoices and so on) lives in its own store under lib/store. A store starts from sample data defined in the constants folder. When you add, edit or delete a record the store updates immediately and saves itself to localStorage under a key that starts with cm: (for example cm:sites, cm:projects, cm:session, cm:permissions and cm:sidebar-collapsed).\n\nPages read from the same stores, so a change in one place shows up everywhere. For example, completing a task on the Dashboard updates the Tasks page, and a new site appears in search and in the Sites list.",
          bullets: [
            "Seed data: the sample records every browser starts with.",
            "Your changes: saved in localStorage and loaded again on the next visit.",
            "Session role, permission matrix, audit log and sidebar state are saved the same way.",
          ],
        },
        {
          heading: "How to reset the demo data",
          steps: [
            "Click the avatar at the top right to open the user menu.",
            "Choose Reset demo data.",
            "Read the confirmation (it says that all new records, edits and deletions will be discarded) and click Reset data.",
          ],
          note: {
            tone: "warning",
            text: "Reset restores all sample data in the stores and removes every saved cm:* entry from your browser. That includes your chosen role, any edits to the permission matrix, the audit log and the sidebar collapsed state. It cannot be undone.",
          },
        },
        {
          heading: "Good to know",
          bullets: [
            "There is no server, so nothing is shared between people or devices and nothing is backed up.",
            "Integrations, exports, emails and similar external actions are simulated for the demo.",
            "If your browser blocks storage, the app still works for the current visit but your changes are lost on reload.",
            "Deleting a record usually archives it and shows a toast with an Undo button for a few seconds. Where a record is truly removed, a confirmation dialog appears first.",
          ],
        },
        {
          heading: "The demo today date",
          body: "The sample data is dated in the past, so the app does not use your computer clock to decide what is overdue or due soon. Instead it uses the most recent date it finds in the data (from expenses, invoices, notifications and tasks) as the demo today. Overdue, due soon and expiring checks, and the date range buttons on the Dashboard, are measured against that date. Forms that stamp a date default to it too.",
          note: {
            tone: "info",
            text: "If you add a record with a later date, the demo today moves forward to match. Relative times in some places, such as the notification bell, still use the real clock.",
          },
        },
      ],
    },
    {
      id: "roles-and-permissions",
      title: "Roles and permissions",
      route: "/organization/roles",
      summary:
        "The seven demo roles, how to switch between them and what each one can see and do. Admins can edit the permission matrix.",
      sections: [
        {
          heading: "How to switch role",
          steps: [
            "Open the user menu (your avatar, top right).",
            "Under Viewing as (demo role), pick Owner, Admin, Site Manager, Team Lead, Worker, Accountant or Client.",
            "A toast confirms the change. The sidebar, buttons and pages update immediately, and your choice is remembered in the browser.",
          ],
          note: {
            tone: "info",
            text: "This switcher is for demonstration only. It is not a login and anyone using the app can pick any role.",
          },
        },
        {
          heading: "What each role can do by default",
          body: "Actions are view, create, edit, delete and approve, applied per module. These are the built-in defaults until someone edits the matrix.",
          bullets: [
            "Owner and Admin: all actions in every module, including Organization.",
            "Site Manager: all actions in Sites, Projects, Map, Team, Workers, Materials, Tasks and Documents. View only everywhere else.",
            "Team Lead: view, create and edit in those same field modules (no delete or approve). View only everywhere else, including sales, rentals and clients.",
            "Worker: view everything, and view, create and edit in Tasks. Sales, rentals and clients are view only.",
            "Accountant: all actions in Budget, Vendors and Reports. View only everywhere else.",
            "Client: view only, and only the Dashboard, Projects, Documents and Notifications modules. Other modules are hidden from the sidebar.",
            "Organization: only Owner and Admin can do more than view. Other roles are limited to viewing it.",
          ],
          note: {
            tone: "tip",
            text: "Modules a role cannot view disappear from the sidebar and from search results, and create or edit buttons are hidden when the role lacks that action.",
          },
        },
        {
          heading: "How to change the permission matrix",
          steps: [
            "Switch to Owner or Admin and open Organization > Roles (/organization/roles).",
            "Choose a role and tick or untick the actions for each module.",
            "Changes apply across the app straight away and are written to the audit log.",
            "Use Reset role on that page to return one role to the defaults.",
          ],
          note: {
            tone: "info",
            text: "The edited matrix is saved in your browser under cm:permissions. The Reset demo data command clears it.",
          },
        },
      ],
    },
    {
      id: "shortcuts-and-tips",
      title: "Shortcuts and tips",
      route: "/dashboard",
      summary:
        "Keyboard shortcuts, theme, collapsible sidebar, responsive behaviour and small conveniences such as undo toasts.",
      sections: [
        {
          heading: "Keyboard shortcuts",
          bullets: [
            "Ctrl+K (Cmd+K on Mac): open global search and the page switcher.",
            "D: toggle between light and dark theme. It is ignored while you type in a field, and when Ctrl, Cmd or Alt are held.",
            "Enter in search jumps to the highlighted result; Esc clears the query, and pressing it again closes the search.",
          ],
        },
        {
          heading: "Theme",
          body: "The app follows your system light or dark setting by default. Use the sun or moon button in the top bar, or press D, to switch. Your choice is remembered in the browser.",
        },
        {
          heading: "Responsive layout",
          bullets: [
            "Large screens show a sidebar rail that you can collapse to icons only with the fold button next to the logo. Hover an icon to see its name.",
            "Smaller screens hide the sidebar. Open it as a slide-in drawer with the menu button at the left of the top bar.",
            "On phones the search bar becomes a search icon.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Archiving or deleting many records shows a toast with Undo. Click it quickly to bring the record back.",
            "The bell and the Notifications sidebar entry show a live unread count.",
            "Page headings, filters and search boxes are consistent across modules, so what you learn on one list works on the others.",
          ],
        },
      ],
    },
    {
      id: "glossary",
      title: "Glossary",
      route: "/docs",
      summary: "Short definitions of the construction and real-estate terms used across the app.",
      sections: [
        {
          heading: "Construction terms",
          bullets: [
            "Site: a physical location where building work happens. A site has a status, budget and spend.",
            "Project: a defined piece of work, usually on a site, with phases, progress, a budget and its own tasks and activity.",
            "Team: a named crew of workers led by a team lead.",
            "Worker: an individual on the labour roster, with a trade, certifications and a current site.",
            "Task: a unit of work assigned to a person with a due date and priority.",
            "Snag: a defect or unfinished item found on inspection that must be fixed before handover.",
            "Change order: a formal change to the agreed scope, cost or schedule of a contract or project.",
            "RFI (request for information): a question sent to a designer or client to clarify drawings or specifications.",
            "Purchase order (PO): a written order to a supplier for materials.",
            "Tender: an invitation for vendors to bid on a package of work.",
          ],
        },
        {
          heading: "Sales, rentals and money",
          bullets: [
            "Unit (property): a sellable or rentable apartment, shop or plot.",
            "Booking: a buyer reserving a unit, usually with a token payment.",
            "Installment plan: the schedule of payments a buyer makes after booking.",
            "Lease: a rental agreement between the developer and a tenant for a unit.",
            "Tenant: the person or company renting a unit.",
            "Invoice (billing): an amount charged to a client. Billed means invoiced; collected means paid.",
            "Receivable: money owed to you. Payable: money you owe vendors.",
            "Net position: billed amount minus expenses.",
            "Audit log: a record of who did what in the app.",
          ],
        },
      ],
    },
  ],
}
