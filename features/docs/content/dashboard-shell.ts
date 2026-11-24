import type { DocModule } from "../types"

export const dashboardShell: DocModule = {
  id: "dashboard-shell",
  title: "Dashboard and app shell",
  icon: "RiDashboardLine",
  summary:
    "The frame around every page (sidebar, top bar, search, notifications, theme, user menu) and the Dashboard home page.",
  overview: [
    {
      heading: "How the pieces fit",
      body: "Every page sits inside the same shell. On the left is the sidebar, along the top is the top bar, and your page appears in the main area. The Dashboard at /dashboard is the landing page and summarises the rest of the app.",
      bullets: [
        "Sidebar: grouped navigation (Overview, Core, Operations, Business, CRM, Management), filtered by your role.",
        "Top bar: search, notification bell, theme toggle, current role label and the user menu.",
        "Dashboard: figures, charts, a needs-attention list, upcoming tasks, quick actions and recent activity, all computed live from the same stores the other modules use.",
      ],
    },
  ],
  pages: [
    {
      id: "app-shell",
      title: "App shell",
      route: "/dashboard",
      summary: "The sidebar, top bar, global search, notification bell, theme toggle and user menu that appear on every page.",
      sections: [
        {
          heading: "Sidebar",
          bullets: [
            "Shows only the modules your current role may view, grouped under Overview, Core, Operations, Business, CRM and Management.",
            "The current page is highlighted. The Notifications entry shows an unread count.",
            "Click the fold button beside the logo to collapse the sidebar to icons, and click it again to expand. Collapsed icons show a tooltip with the name. The choice is remembered in the browser (cm:sidebar-collapsed).",
            "On screens narrower than the large breakpoint the sidebar is replaced by a drawer opened from the menu button in the top bar. It closes when you pick a page.",
          ],
        },
        {
          heading: "Global search",
          body: "Click the search box, or press Ctrl+K (Cmd+K on Mac), then type. With nothing typed you see Quick actions and a Go to list of pages. With text typed, matching records are grouped by type and show up to five per group.",
          bullets: [
            "Pages: every sidebar page your role can view (matched by name).",
            "Quick actions: Create project (needs permission to create projects).",
            "Records: Projects (by name and site), Sites (name, city, status), Workers (name, role, current site), Clients (name, company), Vendors (name, trade), Units (name, site, status) and Documents (name, site).",
          ],
          steps: [
            "Open search with the box or Ctrl+K.",
            "Type part of a name, a site, a city or an ID.",
            "Use the arrow keys and Enter, or click, to open the result.",
          ],
          note: {
            tone: "info",
            text: "Search does not cover tasks, invoices, materials or other record types, and it is not role-filtered for records, only for pages.",
          },
        },
        {
          heading: "Notification bell",
          bullets: [
            "The badge shows the unread count (9+ when there are more than nine).",
            "The popover lists the 8 newest notifications with a type icon (task, payment, approval, alert or info), message and relative time. Unread ones have a dot.",
            "Click a notification to mark it read and open its linked page. Use Mark all read to clear the badge.",
            "View all notifications opens /notifications.",
          ],
        },
        {
          heading: "Theme toggle",
          body: "The sun or moon button switches between light and dark. Pressing D does the same when you are not typing in a field. The default follows your system setting.",
        },
        {
          heading: "User menu",
          bullets: [
            "Shows the demo user (Alex Developer) and the Viewing as list to switch role. See Roles and permissions in Getting started.",
            "Profile opens /organization, and Settings opens /organization/settings.",
            "Reset demo data asks for confirmation and then restores all sample data in your browser.",
          ],
          note: {
            tone: "warning",
            text: "The user name and email are fixed demo values, and the role switcher is not authentication.",
          },
        },
      ],
    },
    {
      id: "dashboard",
      title: "Dashboard",
      route: "/dashboard",
      summary:
        "A live overview of operations: headline figures, finance charts, items that need attention, upcoming tasks and recent activity.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Change the date range for money figures and charts.",
            "Click any attention or activity row to open the related record.",
            "Mark an upcoming task complete from the list.",
            "Create a site, project, worker, purchase order or expense from Quick actions.",
          ],
        },
        {
          heading: "Filters and views: date range",
          body: "The segmented control at the top right has four options. All time is selected by default.",
          bullets: [
            "30D: the last 30 days up to the demo today.",
            "90D: the last 90 days.",
            "YTD: from 1 January of the demo today's year.",
            "All: everything on record.",
          ],
          note: {
            tone: "info",
            text: "Ranges end at the demo today (the latest date in the data), not your computer clock, because the sample data is in the past.",
          },
        },
        {
          heading: "Stat cards",
          bullets: [
            "Active sites: sites whose status is Under construction, out of all sites. Not affected by the range.",
            "Projects in progress: projects with status In progress, out of all projects.",
            "Workers deployed: workers with status assigned, out of the whole roster.",
            "Open tasks: tasks not Done plus project tasks not Completed or Cancelled.",
            "Billed: sum of invoices issued in the range, excluding cancelled invoices. A percentage compares with the previous period of the same length (not shown for All or YTD, or when the previous period is zero).",
            "Collected: the part of billed that is marked Paid.",
            "Expenses: sum of recorded expenses dated in the range. Its trend is shown as good when spend goes down.",
            "Net position: billed minus expenses.",
          ],
        },
        {
          heading: "Charts",
          bullets: [
            "Revenue vs expenses: bars of billed and expenses per week for ranges up to about 120 days, otherwise per month.",
            "Expenses by category: a doughnut of spend share by category in the range, largest first.",
            "Budget utilisation: spent versus budget for up to six sites with a budget, largest budgets first.",
            "Project progress: up to six In progress projects, with their progress percentage.",
          ],
          note: {
            tone: "info",
            text: "Each chart shows an empty message when there is no data for the range.",
          },
        },
        {
          heading: "Needs attention",
          body: "A tabbed panel with a count on each tab. Each shows the first five rows and a +N more note. Rows are red for urgent and amber for warnings. Click a row to open the page.",
          bullets: [
            "Overdue tasks: open tasks and project tasks whose due date is before the demo today, oldest first.",
            "Payments: overdue or late pending/partial customer invoices (billing), unpaid rent payments, and late vendor payments.",
            "Low stock: materials at or below their minimum stock level. Out of stock items are red.",
            "Expiring: active vendor contracts and leases ending within 90 days, and worker certifications expiring within 90 days. Already expired items are red.",
          ],
        },
        {
          heading: "Upcoming tasks",
          body: "The next six open tasks and project tasks with a due date, soonest first. Each row shows its project, a due label (Due today, Due tomorrow, Due in N days or N days overdue) and a priority badge.",
          steps: [
            "Click the check button on a row to mark it complete.",
            "A toast confirms. The completion date is the demo today.",
          ],
          note: {
            tone: "info",
            text: "The check button only shows if your role can edit tasks.",
          },
        },
        {
          heading: "Quick actions",
          body: "Buttons that only appear if your role may perform them.",
          bullets: [
            "Add site: opens the Add site dialog (needs create on Sites).",
            "New project: goes to /projects/new (needs create on Projects).",
            "Add worker: opens the Add worker dialog (needs create on Workers).",
            "Order material: opens the Order material dialog, which raises a purchase order (needs create on Materials).",
            "Record expense: opens the Record expense dialog (needs create on Budget).",
            "Generate report: goes to /reports (needs view on Reports).",
          ],
        },
        {
          heading: "Recent activity",
          body: "The eight most recent events across the app, newest first, shown with the time relative to the demo today. Events come from project activity logs, expenses, issued invoices, task creation and completion, purchase orders and new workers. Click an entry to open it.",
        },
        {
          heading: "Good to know",
          bullets: [
            "Everything recalculates as soon as data changes, for example after adding an expense.",
            "Charts and counts use your browser's saved data, so they can differ from another browser.",
          ],
        },
      ],
    },
  ],
}
