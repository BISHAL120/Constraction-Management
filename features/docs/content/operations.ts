import type { DocModule } from "../types"

export const operations: DocModule = {
  id: "operations",
  title: "Operations: materials, budget, vendors, documents, tasks",
  icon: "RiBookOpenLine",
  summary:
    "Buy and stock materials, track budgets and billing, manage vendors and contracts, file documents with versions and sign-off, and run tasks, approvals and snags.",
  overview: [
    {
      heading: "What this module covers",
      body: "Five areas that run the day-to-day money and paperwork of a site: Materials (stock and purchasing), Budget (allocations, expenses, billing, profit and loss), Vendors (prequalification, tenders and contracts), Documents (files, versions and sign-off) and Tasks (board, approvals and snags).",
      bullets: [
        "Materials: inventory with a movements ledger, requisition to purchase order to goods received, supplier quotations (RFQ) and a supplier list.",
        "Budget: site budgets, cost codes, S-curve and cash-flow forecast, expenses with an approval threshold, client invoices and progress claims, payments, ageing and profit and loss.",
        "Vendors: vendor list with ratings, prequalification and licence or insurance expiry alerts, tenders (bid comparison and award) and contracts with payment schedules.",
        "Documents: folders, tags, expiry dates, version history, approval and a mock e-sign.",
        "Tasks: kanban board, list, a personal inbox, approvals with a history trail, and snag (defect) tracking through re-inspection to close-out.",
      ],
    },
    {
      heading: "How the parts connect",
      bullets: [
        "Receiving goods on a purchase order adds stock, writes a movement to the ledger and moves the linked requisition to received.",
        "Expenses feed the site budget (spent and remaining), the cost-code actuals, the Materials usage panel and the profit and loss report.",
        "Invoices feed profit and loss (revenue), the cash-flow forecast and receivables ageing. Unpaid vendor bills feed payables ageing and the cash-flow forecast.",
        "Awarding a tender creates a draft vendor contract with a default payment schedule. Unpaid contract milestones feed the cash-flow forecast.",
        "Documents can be linked to a site, a project and a vendor. Vendor and document expiry dates raise alerts on their own pages.",
        "My tasks pulls together your tasks, your open snags and your pending approval requests.",
      ],
    },
    {
      heading: "Common behaviour on every page",
      bullets: [
        "Data is mock and saved in your browser. Nothing is sent to a server, and clearing site data resets it.",
        "Money is shown in Singapore dollars (S$).",
        "Lists have a search box, filter dropdowns and a sort dropdown, and are paged. Changing a search or filter returns you to page 1. A Clear filters button appears when no rows match.",
        "On phones and narrow screens, tables turn into stacked cards that show the key fields and the same row actions. Forms open as dialogs.",
        "Buttons and row actions are shown only if your role allows them. Use the role switcher in the app to try other roles. An admin can edit the permission matrix under Organization.",
        "Deleting a record asks for confirmation, and most deletes offer an Undo toast.",
      ],
      note: {
        tone: "info",
        text: "Default permissions by role. Owner and Admin can do everything. Site Manager has full access to materials, tasks and documents and view-only access to budget and vendors. Team Lead can view, create and edit materials, tasks and documents. Accountant has full access to budget and vendors and view-only elsewhere. Client can only view documents (plus dashboard, projects and notifications). Workers can create and edit tasks and view the rest.",
      },
    },
  ],
  pages: [
    /* ------------------------------ MATERIALS ------------------------------ */
    {
      id: "materials",
      title: "Materials overview",
      route: "/materials",
      summary:
        "A dashboard of stock health: stock value, reorder alerts, open purchase orders, requisitions to approve and material spend against budget.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See four totals: Stock value, Low-stock alerts, Open purchase orders and Requisitions to approve.",
            "Review the Reorder alerts list and raise a requisition for an item in one click.",
            "Compare Materials spend with budget for each site.",
            "Jump to the inventory with the Open inventory button.",
          ],
        },
        {
          heading: "How the numbers are worked out",
          bullets: [
            "Stock value = sum of (stock x unit price) over all items.",
            "Low-stock alerts lists items that are Out of stock (stock 0 or less) or Low (stock at or below the reorder point).",
            "Open purchase orders counts POs that are pending or approved (not yet delivered or cancelled).",
            "Requisitions to approve counts requisitions with status pending.",
            "Material usage vs budget, per site: Materials budget is the sum of that site's cost codes in the Materials category. Spent is the sum of that site's Materials expenses that are not rejected. Committed is the total of that site's open POs (pending or approved). On hand is stock value at that site. Used % = (Spent + Committed) / Budget. Sites with no Materials budget are not listed.",
            "The usage bar turns amber above 85% and red above 100%.",
          ],
        },
        {
          heading: "How to raise a requisition from an alert",
          steps: [
            "Find the item under Reorder alerts.",
            "Click Raise requisition.",
            "A pending requisition is created for the item's site. The suggested quantity tops stock up to twice the reorder point (at least 1), the estimate uses the item's unit price and the needed-by date is 7 days away.",
            "Approve it and turn it into a PO from Purchasing.",
          ],
          note: { tone: "info", text: "The Raise requisition button needs create permission on Materials." },
        },
        {
          heading: "Good to know",
          bullets: [
            "Pending requisitions are counted, but the Spent figure in Materials usage only includes expenses logged in Budget. Receiving goods does not create an expense automatically.",
            "On mobile, the usage table becomes one card per site with a progress bar.",
          ],
        },
      ],
    },
    {
      id: "materials-inventory",
      title: "Inventory",
      route: "/materials/inventory",
      summary:
        "Stock items with reorder points, plus a ledger of every stock movement (receipts, issues, wastage, transfers and counts).",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Add, edit and delete stock items.",
            "Adjust stock with a movement: stock in, stock out, wastage, transfer to another site, or set the stock count.",
            "Browse the Movements ledger in a second tab.",
            "See four totals: Items tracked, Stock value, At or below reorder point and Ledger entries.",
          ],
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "Items tab: search by name, category, site or ID. Filter by Category, Site and Stock (In stock, Low, Out). Sort by Name, Lowest cover (stock relative to reorder point), Highest value or Last restocked.",
            "Movements tab: search by item, site, reference, note or person. Filter by movement type. Newest first.",
          ],
        },
        {
          heading: "Stock status",
          bullets: [
            "In stock: stock is above the reorder point.",
            "Low stock: stock is at or below the reorder point but above zero.",
            "Out of stock: stock is zero or less.",
            "The bar on each row shows stock against three times the reorder point.",
          ],
        },
        {
          heading: "How to add an item",
          steps: [
            "Click Add item.",
            "Fill in Name (at least 2 characters), Category, Unit, Current stock, Reorder point, Unit price and Site. Category and Site are required.",
            "Click Add item. If current stock is above 0, an Opening balance stock-in is written to the ledger.",
          ],
        },
        {
          heading: "How to adjust stock",
          steps: [
            "Open the row menu on an item and choose Adjust stock.",
            "Pick the Movement type and enter a Quantity above 0. For Set stock count, enter the counted quantity instead.",
            "For a transfer, choose a different Destination site.",
            "Set the Date and optionally a Reference (for example a delivery order or issue slip number) and a Note.",
            "Click Post movement.",
          ],
        },
        {
          heading: "What each movement does",
          bullets: [
            "Stock in (receipt): adds the quantity and updates Last restocked.",
            "Stock out (issue) and Wastage: subtract the quantity. You cannot take out more than is on hand; a Not enough stock message appears instead.",
            "Transfer to site: subtracts from this site and adds to the same-named item at the destination site. If the destination has no such item, one is created there with the transferred quantity. The ledger shows it as Site A to Site B.",
            "Set stock count (adjustment): sets stock to the counted number and records the difference (positive or negative).",
            "Every movement is written to the ledger with date, signed quantity, site, reference and who made it.",
          ],
        },
        {
          heading: "Fields",
          bullets: [
            "Item: Name, Category (Cement, Steel, Blocks, Plumbing, Electrical, Tiles, Aggregates, Painting, Timber, Other, plus any category already in use), Unit, Current stock, Reorder point, Unit price, Site.",
            "Movement: Type, Quantity (must be above 0), Destination site (transfer only), Date (required), Reference, Note.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Editing an item can change its stock directly. That edit does not write a ledger entry, so use Adjust stock when you want a traceable change.",
            "Row actions need Materials permission: Adjust stock and Edit need edit, Add item needs create, Delete needs delete.",
            "On mobile each item is a card with a stock bar, status and value, and the ledger becomes cards too.",
            "There is no equipment register and no BOQ (bill of quantities) in this module. Inventory tracks consumable materials only.",
          ],
        },
      ],
    },
    {
      id: "materials-orders",
      title: "Purchasing (requisitions, POs and RFQs)",
      route: "/materials/orders",
      summary:
        "Requisition, approval, purchase order and goods received in one flow, plus supplier quotations (RFQ) you can compare and award.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Raise requisitions and approve or reject them.",
            "Turn an approved requisition into a purchase order, or create a standalone PO.",
            "Approve a PO, receive goods against it, edit it, cancel it or delete it.",
            "Issue a request for quotation (RFQ), record vendor quotes, compare them and award one vendor, which creates the PO.",
            "See four totals: Requisitions awaiting approval, Open purchase orders, Committed spend and Open RFQs.",
          ],
        },
        {
          heading: "Workflow: requisition to goods received",
          steps: [
            "Raise: click New requisition (or Raise requisition from the Materials overview). It starts as pending.",
            "Approve or Reject: a user with approve permission on Materials decides. The decision records who decided.",
            "Create PO: on an approved requisition click Create PO. The form is pre-filled from the requisition. Choose the vendor and issue it. The PO is created as approved and the requisition becomes ordered, linked to the PO.",
            "Receive: on an approved PO click Receive, confirm the quantity and the date. The PO becomes delivered.",
            "Stock effect: the quantity is added to the matching item at the PO's site and the item's unit price and Last restocked are updated. If no matching item exists, a new one is created (category Other, unit Units, reorder point 0). A stock-in is written to the ledger as Goods received plus the PO number, and the linked requisition becomes received.",
          ],
          note: {
            tone: "info",
            text: "Items are matched on site plus name (an exact name, or a name that starts with the PO material). Receiving less or more than ordered simply adds the quantity you enter; there is no partial-delivery tracking.",
          },
        },
        {
          heading: "Statuses",
          bullets: [
            "Requisition: pending, approved, rejected, ordered, received.",
            "Purchase order: pending, approved, delivered, cancelled. A PO created from a requisition or an RFQ award starts as approved; a PO created with New PO starts as pending and needs Approve.",
            "RFQ: open, awarded, cancelled.",
          ],
        },
        {
          heading: "Tab: Requisitions",
          bullets: [
            "Search by material, site, requester or reference. Filter by Status and Site. Sort by Newest, Needed by or Value.",
            "Estimate is quantity x estimated unit price.",
            "Fields: Pick from inventory (optional, fills in the material), Material (required), Quantity (above 0), Unit, Estimated unit price, Site (required), Needed by (required). Requested by is the current role and the date is today.",
            "Approve and Reject show only for pending requisitions, Create PO only for approved ones.",
          ],
        },
        {
          heading: "Tab: Purchase orders",
          bullets: [
            "Search by material, vendor, site or PO number. Filter by Status and Vendor. Sort by Newest, Total or Delivery date.",
            "Total = quantity x unit price, recalculated when you edit.",
            "Fields: Vendor (from the supplier list), Material, Quantity (above 0), Unit price, Deliver to site, Expected delivery.",
            "Approve is for pending POs, Receive for approved POs. Edit and Cancel order are hidden once delivered; Cancel is also hidden once cancelled.",
            "Committed spend on the totals is the sum of open POs (pending or approved) that have not been received.",
          ],
        },
        {
          heading: "Tab: Quotations (RFQ)",
          steps: [
            "Click New RFQ. Enter Material, Quantity, Unit, Site, Closing date and the vendors to invite as a comma-separated list (at least one).",
            "On an open RFQ choose Add quote from its menu. Pick the vendor and enter Unit price (above 0), Lead time in days, Quote valid until and an optional note. Recording a second quote for the same vendor replaces the first, and an uninvited vendor is added to the invited list.",
            "Compare the quotes. They are sorted by price and tagged Best price (lowest) and Fastest (shortest lead time). Total = unit price x RFQ quantity.",
            "Click Award on a quote (needs approve permission). An approved PO is created for that vendor with delivery set to today plus the lead time, and the RFQ becomes awarded.",
          ],
          note: { tone: "info", text: "The closing date is informational. A past closing date does not stop you adding quotes or awarding while the RFQ is still open." },
        },
        {
          heading: "Permissions",
          bullets: [
            "Materials create: New requisition, New PO, Create PO, New RFQ.",
            "Materials approve: approve or reject requisitions, approve POs, award RFQs.",
            "Materials edit: receive goods, edit or cancel POs, add RFQ quotes.",
            "Materials delete: delete requisitions, POs and RFQs.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "There is no three-way matching (PO, goods received and supplier invoice). Receiving goods does not create a payable or an expense.",
            "Approval is single-step and has no value limits on this page.",
            "On mobile each requisition, PO and quote is a card with its actions; the three tabs stay available.",
          ],
        },
      ],
    },
    {
      id: "materials-vendors",
      title: "Material suppliers",
      route: "/materials/vendors",
      summary: "A simple list of approved material suppliers used for POs and RFQs.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Add, edit and delete suppliers.",
            "Activate or deactivate a supplier from its row menu.",
            "Search by name, contact, email or category, filter by Status (Active, Inactive) and sort by Name or Rating.",
          ],
        },
        {
          heading: "Fields",
          bullets: [
            "Company name (at least 2 characters), Contact person, Phone (at least 6 characters), Email (must be a valid email).",
            "Categories: comma separated, at least one.",
            "Rating: 0 to 5 in steps of 0.1. Status: Active or Inactive.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "These suppliers feed the vendor dropdowns for purchase orders and RFQ quotes. They are separate from the Vendors module (subcontractors with prequalification and contracts).",
            "Needs Materials permission: create to add, edit to change or deactivate, delete to remove.",
            "On mobile each supplier is a card showing contact, rating, status and category tags.",
          ],
        },
      ],
    },

    /* ------------------------------- BUDGET -------------------------------- */
    {
      id: "budget",
      title: "Budget overview",
      route: "/budget",
      summary:
        "Site budgets and utilisation, cost codes with actual and variance, a project S-curve and a monthly cash-flow forecast.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Set or change the total budget for a site (Set site budget).",
            "Manage cost codes (budget lines) per site and category.",
            "View the S-curve for a site and the company cash-flow forecast.",
            "Watch four totals: Total budget, Spent to date, Remaining and Sites above 90%.",
          ],
        },
        {
          heading: "Tab: Allocations",
          bullets: [
            "One row per site with Budget, Spent, Remaining and Utilisation.",
            "Spent per site = the site's starting spent figure plus every expense you log for that site that has counted status (approved). Pending and rejected expenses do not count.",
            "Remaining = Budget minus Spent. Utilisation = Spent / Budget. The bar turns amber above 85% and red above 100%, and Remaining shows red when negative.",
            "Sites above 90% counts sites whose utilisation is over 90%.",
            "Edit budget and Delete are in the row menu and need Budget edit permission.",
          ],
          steps: [
            "Click Set site budget.",
            "Choose a Site and enter a Total budget above 0.",
            "Save. If the site already has a budget, it is updated rather than duplicated.",
          ],
        },
        {
          heading: "Tab: Cost codes",
          bullets: [
            "Each site starts with six codes that split its budget: Labour L-100 (30%), Materials M-200 (35%), Equipment E-300 (10%), Subcontractor S-400 (15%), Utilities U-500 (5%) and Contingency C-900 (5%).",
            "Actual for a code = counted expenses for that site in the same category. Variance = Budget minus Actual (red when over).",
            "Search by code, description, site or category. Filter by Site and Category. Sorted by site then code.",
            "Fields: Site, Category (the expense categories plus Contingency), Cost code (at least 2 characters), Budget (0 or more), Description (at least 2 characters).",
          ],
          note: { tone: "info", text: "Cost-code budgets and the site allocation are separate numbers. Changing one does not change the other, so keep them in step yourself." },
        },
        {
          heading: "Tab: S-curve and cash flow",
          bullets: [
            "S-curve: choose a site. Planned is the site budget spread over the months from its start date to its estimated end date using a smooth S shape. Actual is spend to date placed on the same curve up to the current month. Forecast is a dashed line continuing to the estimate at completion.",
            "Estimate at completion (EAC) = spent to date divided by site progress (progress is at least 5% to avoid extreme results, and EAC is never below what is already spent). It is shown against the budget above the chart.",
            "Cash-flow forecast: inflow per month is payments received plus the unpaid balance of each live invoice placed in its due month (overdue amounts move to the current month). Outflow is counted expenses by month, vendor bills (paid in the month paid, unpaid in the due month) and unpaid contract milestones for contracts that are not closed. Net position is the running total of inflow minus outflow. The chart shows the past months and six months ahead.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The S-curve is an illustrative model driven by dates, budget and progress. It is not built from a task schedule.",
            "Cost codes and the forecast need a site with a budget and start and end dates. If no site is available the chart shows an empty message.",
            "Allocation and cost-code changes need Budget edit (or create/delete for new and removed codes).",
            "On mobile, tables become cards and charts scale to the screen width.",
          ],
        },
      ],
    },
    {
      id: "budget-expenses",
      title: "Expenses and approval thresholds",
      route: "/budget/expenses",
      summary:
        "Log costs against a site and project. Expenses of S$10,000 or more wait for approval before they count towards the budget.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Log, edit and delete expenses.",
            "Approve or reject pending expenses with an optional comment.",
            "Check four totals: Approved expenses, Awaiting approval (count and value), Top category and Records.",
          ],
        },
        {
          heading: "Approval threshold",
          bullets: [
            "An expense of S$10,000 or more is saved as pending and a Sent for approval message appears. Anything below S$10,000 is approved straight away.",
            "Editing an expense re-applies the rule: it becomes pending again if the new amount is S$10,000 or more, otherwise approved.",
            "Only approved expenses count towards site spent, cost-code actuals, Materials usage and profit and loss. Pending and rejected ones do not.",
          ],
        },
        {
          heading: "Workflow",
          steps: [
            "Log expense: status is pending (at or above the threshold) or approved.",
            "A user with Budget approve permission clicks Approve or Reject on a pending row and may add a comment.",
            "The decision records who decided and the comment. Approved expenses start counting immediately; rejected ones never count.",
          ],
          note: { tone: "info", text: "Statuses: pending, approved, rejected. There is no way to reopen a rejected expense other than editing it, which re-runs the threshold rule." },
        },
        {
          heading: "How to log an expense",
          steps: [
            "Click Log expense.",
            "Fill in Description (at least 3 characters), Category (Labour, Materials, Equipment, Subcontractor, Utilities, Permits, Other), Amount (above 0), Site and Project (the project list narrows to the chosen site), Date, and an optional Vendor.",
            "Save. The submitter is recorded as the current role.",
          ],
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "Search by description, category, site, project, vendor or ID.",
            "Filter by Category, Site and Status (approved, pending, rejected).",
            "Sort by Newest, Amount or Category.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The starting demo expenses are already included in each site's baseline spent figure. Only expenses you add are added on top, which avoids double counting.",
            "Budget create permission is needed to log, edit to change, approve to decide and delete to remove.",
            "On mobile each expense is a card with amount, category, date, status and any decision note.",
          ],
        },
      ],
    },
    {
      id: "budget-billing",
      title: "Billing (invoices, claims, payments and ageing)",
      route: "/budget/billing",
      summary:
        "Client invoices and progress claims with retention, payment recording, receivables and payables ageing, and a printable invoice.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Create invoices and progress claims (interim certificates), edit, cancel or delete them.",
            "Record full or partial payments and delete a payment.",
            "Preview and print an invoice or claim.",
            "See ageing for client receivables and unpaid vendor bills, and mark vendor bills paid.",
            "Check four totals: Billed, Collected (with percent of billed), Overdue and Retention held.",
          ],
        },
        {
          heading: "Tab: Invoices and claims",
          bullets: [
            "Search by client, site, description or number. Filter by Status (paid, partial, pending, overdue, cancelled), Type (Invoice, Progress claim) and Site. Sort by Newest, Amount or Due date.",
            "Each row shows amount, outstanding balance, due date and status. Claims are labelled with their claim number.",
            "Status is worked out live: cancelled if cancelled; paid if the balance is zero; overdue if a balance remains and the due date has passed; partial if some payment is in and it is not yet due; otherwise pending.",
          ],
        },
        {
          heading: "Retention and balance",
          bullets: [
            "Retention = invoice amount x retention percent (0 to 20%, default 5%). Net payable = amount minus retention.",
            "Balance = net payable minus payments received (never below zero). Retention held on the totals sums retention across live (not cancelled) invoices.",
            "Retention is treated as held back, so an invoice counts as fully paid once the net payable is received. The print-out notes retention is released at the end of the defects liability period; there is no separate retention-release step in the app.",
          ],
        },
        {
          heading: "How to create an invoice",
          steps: [
            "Click New invoice / claim and keep Type as Invoice.",
            "Enter Client (at least 2 characters), Site, Description (at least 3 characters), Amount (above 0), Retention %, Issue date and Due date (default 30 days out).",
            "Save. It starts pending.",
          ],
        },
        {
          heading: "How to create a progress claim",
          steps: [
            "Choose Type: Progress claim (interim certificate).",
            "Enter Contract value, Work done to date (%) and Previously certified.",
            "The This claim box shows the amount: contract value x work done % minus previously certified. It must be above 0, otherwise the form shows Work done must exceed previously certified.",
            "Save. The claim number is the count of earlier claims on that site plus one.",
          ],
        },
        {
          heading: "How to record a payment",
          steps: [
            "On an unpaid invoice click Record payment (needs Budget edit).",
            "Enter the Amount received (above 0, pre-filled with the balance), the Date, a Method (Bank transfer, GIRO, Cheque, Cash) and a Reference.",
            "Save. A payment larger than the balance is refused with a Payment exceeds balance message. The invoice becomes paid when the balance reaches zero, otherwise partial.",
          ],
          note: { tone: "info", text: "Deleting a payment on the Payments tab sets the invoice back to partial." },
        },
        {
          heading: "Tab: Payments",
          bullets: ["Lists every payment received, newest first, with invoice, client, method, reference and amount. Delete payment needs Budget delete permission."],
        },
        {
          heading: "Tab: Ageing",
          bullets: [
            "Pick the Ageing as of date (defaults to today). It also drives the overdue status on the first tab.",
            "Each outstanding balance goes into a bucket by days past its due date: Current (not yet due), 1-30, 31-60, 61-90 and 90+ days.",
            "Accounts receivable groups client balances by bucket with a total row. Accounts payable lists unpaid vendor bills with an age tag, and Mark paid sets the bill paid with today's date.",
            "The chart compares receivables and payables per bucket.",
          ],
        },
        {
          heading: "Print preview",
          steps: [
            "Open the row menu on an invoice and choose Preview / print.",
            "Review the invoice. Claims show contract value, work done, previously certified, retention, net amount due, payments received and balance.",
            "Click Print / save PDF. A separate print window opens with the invoice and the browser print dialog; choose Save as PDF there if you want a file.",
          ],
          note: { tone: "warning", text: "The print window can be blocked by a popup blocker. If nothing opens, allow popups for this site and try again." },
        },
        {
          heading: "Good to know",
          bullets: [
            "Cancel invoice is hidden for paid or cancelled invoices. Cancelled invoices are excluded from totals, ageing, cash flow and profit and loss.",
            "The invoice is issued from a fixed demo company name and UEN. Tax such as GST is not calculated.",
            "Budget create permission is needed for new invoices, edit for payments and cancelling, delete for removing.",
            "On mobile each invoice is a card with its balance and actions, and ageing tables become one card per client.",
          ],
        },
      ],
    },
    {
      id: "budget-profit-loss",
      title: "Profit and loss",
      route: "/budget/profit-loss",
      summary: "Revenue from invoices against costs, by month and by site, with margin.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Read four totals: Revenue (billed), Costs to date, Net profit and Margin.",
            "View a monthly chart of revenue, costs and profit.",
            "Compare profitability site by site.",
          ],
        },
        {
          heading: "How it is calculated",
          bullets: [
            "Revenue = the full amount of every invoice and claim that is not cancelled (billed, not necessarily collected).",
            "Site costs = the site's spent figure from the budget allocation (its starting spent plus counted expenses).",
            "Profit = revenue minus costs. Margin = profit / revenue, shown as a percent (0 if there is no revenue).",
            "Monthly chart: revenue is placed in the month an invoice was issued. Costs combine approved expenses (by expense date) and paid vendor bills (by paid date). Profit is revenue minus costs for that month.",
            "Only sites that have a budget appear in the by-site table.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "This page is read-only and has no filters or date range.",
            "Because site costs use the budget spent figure while the monthly chart uses transaction dates, the two views can differ for the demo starting data.",
            "Negative profit and margin are shown in red.",
            "On mobile the site table becomes cards and the chart scales down.",
          ],
        },
      ],
    },

    /* ------------------------------- VENDORS ------------------------------- */
    {
      id: "vendors",
      title: "Vendors and tenders",
      route: "/vendors",
      summary:
        "Subcontractors and suppliers with ratings, prequalification and licence or insurance expiry alerts, plus a Tenders tab to invite bids, compare and award.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Add, edit, activate or deactivate and delete vendors.",
            "Open a vendor's page by clicking its name.",
            "Run tenders from the Tenders tab (see below).",
            "Check four totals: Active vendors, Expiry alerts (licence or insurance within 30 days), Fully prequalified and Blacklisted.",
          ],
        },
        {
          heading: "Tab: Vendors",
          bullets: [
            "Search by name, contact, trade or email.",
            "Filter by Trade, Status (Active, Inactive, Blacklisted) and Compliance (Expiring or expired, Up to date).",
            "Sort by Name, Rating or Projects completed.",
            "Columns: trade, average rating, prequalification score out of 5, expiry alert tags and status. Blacklisted vendors show a Blacklisted tag instead of their status.",
            "Fields: Company name (at least 2 characters), Contact person, Phone (at least 6), Email (valid email), Trade (Materials, Subcontractor, Electrical, Plumbing, HVAC, Interior, Landscaping, Equipment, Other) and Status.",
            "A new vendor starts with rating 3 and an empty prequalification checklist.",
          ],
        },
        {
          heading: "Tab: Tenders",
          steps: [
            "Click New tender. Enter Title (at least 3 characters), Scope of works (at least 5 characters), Site and Closing date (default 14 days out). It starts open.",
            "Invite vendor from the tender menu. Only active vendors who are not blacklisted can be invited.",
            "Record bid for a vendor: Bid amount (above 0), Duration in days, Technical score (0 to 100) and an optional note. A second bid from the same vendor replaces the first, and a bidder who was not invited is added to the invited list.",
            "Compare bids in the table. Bids are ranked by weighted score and the lowest bid is tagged Lowest.",
            "Close bidding when the deadline has passed (optional), then click Award on the winning bid (needs Vendors approve).",
          ],
        },
        {
          heading: "Tender scoring and award",
          bullets: [
            "Weighted score = 60% price + 40% technical. The price part is (lowest bid / this bid) x 60, so the lowest bid gets full 60 points. The technical part is the technical score x 0.4. The result is rounded.",
            "Awarding creates a vendor contract for the winner using the bid amount, a start date of today and an end date of today plus the bid duration. The contract starts at the draft stage with 5% retention and a 30/70 payment schedule (Mobilisation due in 14 days, Completion due at the end date). The tender becomes awarded and keeps a link to the contract.",
            "Tender statuses: open, closed, awarded, cancelled. Invite is hidden once awarded, Record bid is hidden once awarded or cancelled, and Close bidding only shows while open. Cancel tender is hidden once awarded or cancelled.",
          ],
          note: { tone: "info", text: "Closing date is for information. It does not close the tender automatically; use Close bidding." },
        },
        {
          heading: "Good to know",
          bullets: [
            "Permissions use the Vendors module: create (add vendor, new tender), edit (edit, invite, bids, close, cancel), approve (award), delete.",
            "Tender search covers title, site and scope; you can filter by status. Results are paged five at a time.",
            "On mobile vendors and bids are cards, and the Tenders tab stacks into one card per tender.",
          ],
        },
      ],
    },
    {
      id: "vendors-detail",
      title: "Vendor profile",
      route: "/vendors/[vendorId]",
      summary:
        "One vendor's rating breakdown, prequalification checklist, licence and insurance expiry, contracts and payments.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Rate the vendor on four scores.",
            "Tick off the prequalification checklist.",
            "Record licence number and licence and insurance expiry dates.",
            "Blacklist the vendor or remove them from the blacklist.",
            "See all contracts and payments for this vendor.",
          ],
        },
        {
          heading: "Ratings",
          steps: [
            "Click Rate.",
            "Enter Quality, Price, Delivery and Safety, each from 0 to 5 in steps of 0.5.",
            "Save. The overall rating is the average of the four scores rounded to one decimal, and it is written back to the vendor so lists and sorting use it.",
          ],
        },
        {
          heading: "Prequalification",
          bullets: [
            "Five checks: Trade licence verified, Insurance certificate on file, Safety record reviewed (bizSAFE), Client references checked and Financial standing reviewed.",
            "The score (for example 3/5) shows next to the heading and in the vendors list. Ticking a box saves immediately.",
            "Vendors with all five are counted as Fully prequalified on the vendors page.",
            "Checkboxes are read-only without Vendors edit permission.",
          ],
        },
        {
          heading: "Licence and insurance expiry alerts",
          steps: [
            "Click Update on the Licence and insurance card.",
            "Enter Licence number, Licence expiry and Insurance expiry (both optional).",
            "Save.",
          ],
          bullets: [
            "Status tags: Valid (more than 30 days left), Expires in N days (30 days or fewer, amber), Expired N days ago (red) and Not recorded.",
            "Anything at 30 days or fewer shows as an alert on the vendors list and is counted in the Expiry alerts total and the Compliance filter.",
          ],
        },
        {
          heading: "Blacklisting",
          steps: [
            "Click Blacklist (needs Vendors edit).",
            "Enter a Reason (at least 3 characters) and confirm.",
            "The vendor is marked blacklisted and set to inactive. A banner shows the reason and says the vendor is excluded from new tenders. Use Remove from blacklist to lift it (the vendor stays inactive until you reactivate them).",
          ],
        },
        {
          heading: "Contracts and payments",
          bullets: [
            "Contracts lists contracts for this vendor with site, term and value.",
            "Payments lists vendor bills with invoice number, due date, paid date and amount.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "If the vendor does not exist (for example it was deleted) a Vendor not found message links back to the list.",
            "On small screens the cards stack in a single column.",
          ],
        },
      ],
    },
    {
      id: "vendors-contracts",
      title: "Vendor contracts",
      route: "/vendors/contracts",
      summary:
        "Contracts move through draft, signed, active and closed, each with a payment schedule and retention.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Create, edit and delete contracts.",
            "Advance a contract through its lifecycle.",
            "Manage a contract's payment schedule (add, mark paid or unpaid, remove milestones).",
            "Read four totals: Active contracts, Open contract value (not closed), Paid to date and Due in 30 days.",
          ],
        },
        {
          heading: "Lifecycle stages",
          steps: [
            "draft: how every new contract starts, including those created by awarding a tender. Action: Mark signed.",
            "signed: records today as the signed date. Action: Activate.",
            "active: work is under way. Action: Close out.",
            "closed: the final stage. The contract is marked completed.",
          ],
          note: { tone: "info", text: "Stages only move forward one step at a time. Closing a contract that still has unpaid milestones shows a reminder, but is allowed." },
        },
        {
          heading: "How to create a contract",
          steps: [
            "Click New contract.",
            "Choose an active Vendor and a Site, then enter Project / package (at least 2 characters), Contract value (above 0), Retention % (0 to 20, default 5), Start and End dates (end must not be before start) and a Scope (at least 3 characters).",
            "Save. A default payment schedule is built for you: Mobilisation (30%) due 14 days after start and Completion and retention (the remaining 70%) due on the end date.",
          ],
        },
        {
          heading: "Payment schedule",
          bullets: [
            "Open it from the row menu (Payment schedule). Each milestone shows its label, due date, amount and the retention portion (amount x retention %).",
            "Mark paid toggles a milestone (and Paid (undo) reverses it). Remove deletes it. Add milestone takes a Label (at least 2 characters), Due date and Amount (above 0).",
            "Paid to date adds up paid milestones. Due in 30 days adds up unpaid milestones due within the next 30 days (including overdue ones). The Paid column on the list is paid milestones divided by contract value.",
            "Milestone amounts are not checked against the contract value, so keep them consistent yourself.",
            "Unpaid milestones on contracts that are not closed appear in the budget cash-flow forecast.",
          ],
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "Search by vendor, site, project, scope or ID.",
            "Filter by Stage and Site.",
            "Sort by Newest, End date or Value.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Needs Vendors create to add, edit to change or advance the stage and edit the schedule, delete to remove.",
            "Retention here is tracked as a percentage per contract and shown per milestone. There is no variation order or final-account feature.",
            "On mobile each contract is a card showing value, site, end date, stage and actions.",
          ],
        },
      ],
    },

    /* ------------------------------ DOCUMENTS ------------------------------ */
    {
      id: "documents",
      title: "Documents",
      route: "/documents",
      summary:
        "Drawings, permits, contracts and reports in a folder tree, with tags, expiry tracking, approval status and version count.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Upload documents, edit their details and delete them.",
            "Organise with folders and subfolders (create, rename, delete).",
            "Search, filter and sort the list, and open a document for its full page.",
            "Check four totals: Documents, Awaiting sign-off, Expiring or expired and File versions.",
          ],
        },
        {
          heading: "Folders",
          bullets: [
            "The left panel lists All documents, your folder tree with a count per folder (including subfolders) and Unfiled. On mobile it becomes a Folder dropdown.",
            "Documents without a folder are placed in a sensible default folder by type (for example permits and contracts) when one exists.",
            "Row menu on a folder: Add subfolder, Rename, Delete. Deleting a folder also removes its subfolders and makes their documents unfiled; they are not deleted.",
            "New folder takes a Name (at least 2 characters) and an optional Parent folder.",
          ],
        },
        {
          heading: "How to upload a document",
          steps: [
            "Click Upload document (or New folder first if you need one).",
            "Choose a file in the upload box. Allowed types are pdf, jpg, jpeg, png, xlsx, docx and dwg, up to 50 MB. The name fills in from the file if left blank.",
            "Fill in Name (at least 3 characters), Type (drawing, contract, permit, report, photo, other), Category (at least 2 characters), Folder, Site (required), and optionally Project, Vendor, Tags (comma separated), Expiry date and Description.",
            "Click Add document. It is saved as version 1 with approval set to none.",
          ],
          note: { tone: "warning", text: "Upload is simulated. The progress bar is for show and the file itself is not stored; only its name and size are kept. Download gives a small placeholder text file." },
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "Search by name, category, site, project, uploader or tag.",
            "Filter by Type, Site, Approval (none, pending, approved, rejected, signed) and Expiry (Needs attention, Has expiry).",
            "Sort by Newest, Name or Expiry date.",
            "Each row shows tags for type, approval state, expiry warning and your tags, the current version (v1, v2...) and who uploaded it and when.",
          ],
        },
        {
          heading: "Expiry rules",
          bullets: [
            "Documents with an expiry date show Valid (more than 30 days left), Expires in N days (30 or fewer, amber) or Expired N days ago (red).",
            "Expiring or expired counts every document that is in the amber or red state.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Editing a document (Edit details) changes its metadata only. To change the file, add a new version on its page.",
            "Permissions use the Documents module: create (upload and new folder), edit (edit details, manage folders), delete. Clients can view only.",
            "On mobile each document is a card with its tags and the same row menu.",
          ],
        },
      ],
    },
    {
      id: "documents-detail",
      title: "Document page",
      route: "/documents/[documentId]",
      summary:
        "A single document with preview, details, tags, approval and sign-off, and its full version history.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See a preview placeholder, details (category, size, uploader, expiry, vendor, description) and the folder in the page header.",
            "Download the file, upload a new version, add or remove tags, request approval, approve or reject, and e-sign.",
            "Review the full version history.",
            "Delete the document (needs Documents delete).",
          ],
        },
        {
          heading: "Versions",
          steps: [
            "Click New version (needs Documents edit).",
            "Choose the file and enter What changed? (at least 3 characters).",
            "Click Upload version. It becomes the next version number, every earlier version is marked superseded and the newest is marked current.",
          ],
          bullets: [
            "The history table lists version, file name, note, who uploaded it and when, and status (current or superseded), with a Download button on each row.",
            "Uploading a new version resets approval to pending if the document had any approval state (so a previously signed document needs sign-off again). A document with no approval stays at none.",
          ],
        },
        {
          heading: "Tags",
          bullets: [
            "Click Add tag and type a word. Tags are lower-cased and duplicates are ignored.",
            "Click a tag to remove it. Both need Documents edit permission.",
            "Tags are searchable on the documents list.",
          ],
        },
        {
          heading: "Approval and sign-off workflow",
          steps: [
            "none or rejected: click Request approval. The state becomes pending with a note of who asked and when.",
            "pending: a user with Documents approve permission clicks Approve or Reject and may add a comment. The decision is saved on the document with the decider's name.",
            "approved: the approver can click E-sign (mock). The state becomes signed and records who signed and when.",
          ],
          note: { tone: "info", text: "States: none, pending, approved, rejected, signed. A rejected document can be re-requested. E-sign is a simulation with no real signature or certificate." },
        },
        {
          heading: "Linking",
          bullets: [
            "A document is linked to a Site (required), and optionally to a Project and a Vendor when uploaded or edited. These show in the header and details and can be searched or filtered on the list.",
            "The folder and tags give extra ways to group documents.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Preview is a placeholder (an image box for photos, a page outline for other types). Actual file contents are not stored.",
            "Download produces a placeholder text file named after the current version.",
            "If the document no longer exists you see a Document not found message with a link back.",
            "On narrow screens the preview, details and approval cards stack, and the version table becomes cards.",
          ],
        },
      ],
    },

    /* -------------------------------- TASKS -------------------------------- */
    {
      id: "tasks",
      title: "Tasks (board, list and my tasks)",
      route: "/tasks",
      summary:
        "A kanban board, a filtered list and a personal inbox that gathers your tasks, snags and approval requests.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Create, edit and delete tasks.",
            "Move tasks between columns by drag and drop or the Move to dropdown on each card.",
            "Switch between Board, List and My tasks tabs.",
            "Read four totals: Open tasks, Overdue, In review and Done.",
          ],
        },
        {
          heading: "Status workflow",
          bullets: [
            "To Do, In Progress, In Review and Done. Tasks can move to any column in any order.",
            "Moving a task to Done stamps today as its completed date; moving it back out clears it.",
            "Priorities: Low, Medium, High, Urgent.",
            "A task shows an overdue tag (N days overdue) once its due date has passed, or a Due today / Due in N days tag when 2 days or fewer remain. Done tasks show neither.",
          ],
        },
        {
          heading: "How to create a task",
          steps: [
            "Click New task.",
            "Fill in Title (at least 3 characters), Description (optional), Status, Priority, Site, Project (narrows to the chosen site), Assigned to (at least 2 characters) and Due date.",
            "Save. It is created by Project Manager and dated today.",
          ],
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "One toolbar applies to all tabs: search by title, description, assignee, site, project or ID; filter by Site, Priority and Assignee; sort by Due date, Priority or Newest.",
            "The List tab adds a Status filter and is paged (8 per page).",
          ],
        },
        {
          heading: "My tasks inbox",
          bullets: [
            "Choose a person under Viewing inbox for. It defaults to the first name alphabetically among task and snag assignees.",
            "The inbox combines: that person's tasks that are not Done, their snags that are open or in progress, and approval requests they raised that are still pending.",
            "Each item has a kind tag, a short description and an Open link to Tasks, Snags or Approvals.",
          ],
          note: { tone: "info", text: "My tasks lets you view any person's inbox. It is not tied to the signed-in role." },
        },
        {
          heading: "Good to know",
          bullets: [
            "Dragging needs Tasks edit permission. Without it, cards are fixed and the Move to dropdown is hidden.",
            "On phones the board scrolls sideways one column at a time (touch dragging is not supported, so use the Move to dropdown). On tablets it shows two columns and on desktop four.",
            "Edit needs Tasks edit, New task needs create, Delete needs delete.",
            "There is no gantt, sub-task or comment feature on tasks.",
          ],
        },
      ],
    },
    {
      id: "tasks-approvals",
      title: "Approvals",
      route: "/tasks/approvals",
      summary:
        "Request, approve or reject sign-offs linked to a task. Every decision needs a comment and is kept in a history trail.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Request an approval linked to a task.",
            "Approve or reject a pending request with a required comment.",
            "View the history trail, reopen a decided request and delete requests.",
            "See three totals: Pending, Approved and Rejected.",
          ],
        },
        {
          heading: "How to request an approval",
          steps: [
            "Click Request approval.",
            "Enter What needs approval? (at least 3 characters), choose the Linked task, confirm Requested by (at least 2 characters, pre-filled with your role) and optionally add Notes for the approver.",
            "Click Send request. It is pending and the first history entry is recorded.",
          ],
        },
        {
          heading: "How to approve or reject",
          steps: [
            "On a pending row click Approve or Reject (needs Tasks approve permission).",
            "Enter a Comment of at least 3 characters. A decision cannot be saved without one.",
            "Confirm. The status, decider, date and comment are saved and a history entry is added.",
          ],
        },
        {
          heading: "Workflow and history",
          bullets: [
            "Statuses: pending, approved, rejected.",
            "Reopen as pending (row menu, needs approve permission) clears the decider and date and adds a Reopened for review entry to the trail.",
            "View history opens a timeline of events in date order: requested, approved, rejected and commented, each with who, when and any comment.",
            "The list shows who decided, when and the comment alongside the status.",
          ],
        },
        {
          heading: "Filters, search and sort",
          bullets: ["Search by title, requester, approver, task ID or approval ID. Filter by Status. Sort by Newest or Title."],
        },
        {
          heading: "Good to know",
          bullets: [
            "Request approval needs Tasks create, and Delete needs Tasks delete.",
            "Approvals are single-step. There are no multi-level chains or due dates.",
            "On mobile each request is a card with its status, comment and actions.",
          ],
        },
      ],
    },
    {
      id: "tasks-snags",
      title: "Snags (defects)",
      route: "/tasks/snags",
      summary:
        "Report defects with location, photo, assignee and deadline, then follow them through re-inspection to close-out.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Report, edit and delete snags.",
            "Open a snag to see its location, photo, details and full history.",
            "Move it through start work, resolved, re-inspection and close-out.",
            "Read four totals: Open snags (open or in progress), Critical not closed, Awaiting re-inspection and Closed out.",
          ],
        },
        {
          heading: "How to report a snag",
          steps: [
            "Click Report snag.",
            "Fill in Title (at least 3 characters), Description (at least 3 characters), Severity (minor, major, critical), Site, Project, Location (at least 2 characters, for example Block A, level 5, near lift), Reported by, Assigned to and Deadline (default 7 days out).",
            "Optionally attach a photo in the upload box.",
            "Save. It starts open, re-inspection none, and the history records Snag reported.",
          ],
          note: { tone: "warning", text: "The photo upload is simulated. Only the file name is saved and the snag shows a photo placeholder, not the picture." },
        },
        {
          heading: "Workflow",
          steps: [
            "open: Start work (needs Tasks edit) moves it to in-progress.",
            "in-progress: Mark resolved moves it to resolved (the resolved date is saved and re-inspection is reset to none).",
            "resolved: Request re-inspection sets re-inspection to requested and shows a re-inspect tag in the list.",
            "While re-inspection is requested, a user with Tasks approve permission chooses Pass (re-inspection passed) or Fail. Fail needs a note about what still needs fixing, sets the snag back to in-progress and marks re-inspection failed so it can be fixed and resolved again.",
            "Close out (needs approve permission) is available on a resolved snag after a passed re-inspection, or straight away for a minor snag. It needs a Close-out note, sets the status to closed and saves the note.",
          ],
          note: { tone: "info", text: "Statuses: open, in-progress, resolved, closed. Re-inspection: none, requested, passed, failed. Major and critical snags cannot be closed without a passed re-inspection." },
        },
        {
          heading: "History",
          bullets: ["Each action is logged with the action text, who did it and the date. The list of entries appears at the bottom of the snag detail window."],
        },
        {
          heading: "Filters, search and sort",
          bullets: [
            "Search by title, description, location, assignee, site or ID.",
            "Filter by Status, Severity, Site and Assignee.",
            "Sort by Severity (default, most severe first), Deadline or Newest.",
            "A snag past its deadline that is not closed shows an overdue tag.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Click a row (or Open in its menu) to see the detail window. Edit needs Tasks edit, Report snag needs create, Delete needs delete.",
            "Your open snags also appear in My tasks on the Tasks page.",
            "On mobile each snag is a card with severity, status, deadline and the actions; the detail window scrolls.",
          ],
        },
      ],
    },
  ],
}
