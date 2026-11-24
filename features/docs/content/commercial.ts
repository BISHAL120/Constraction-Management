import type { DocModule } from "../types"

export const commercial: DocModule = {
  id: "commercial",
  title: "Commercial: properties, sales, rentals, clients",
  icon: "RiBuilding2Line",
  summary:
    "Manage sellable and rentable units, take buyers from lead to completed sale, run leases and rent collection, and keep a CRM of clients.",
  overview: [
    {
      heading: "How the four areas connect",
      body:
        "Properties holds the units. Sales turns a unit into a booking with a payment plan. Rentals turns a unit into a lease with a rent schedule. Clients is the CRM for the companies and people you deal with. Actions in one area update the others, so a unit's status always reflects what is happening to it.",
      bullets: [
        "Creating a booking sets the unit to Reserved. Completing the sale sets it to Sold.",
        "Cancelling a booking releases the unit back to Available and cancels unpaid instalments.",
        "Creating a lease (directly or by approving an application) sets the unit to Rented. Terminating a lease frees the unit (Available).",
        "Booking a lead on the sales pipeline marks the lead Booked, and later booking steps move it to Contracted and Handover.",
        "Logging a CRM activity with a follow-up date creates a task in the Tasks module for the client's account manager.",
      ],
    },
    {
      heading: "Unit statuses",
      bullets: [
        "Available: free to book or lease.",
        "Reserved: a booking is in progress (stored as Booked, shown as Reserved).",
        "Sold: the sale was completed.",
        "Rented: an active lease exists.",
        "Under Maintenance: taken out of sale and rent. Setting Available or Under Maintenance clears the buyer and tenant labels on the unit.",
      ],
    },
    {
      heading: "Permissions",
      body:
        "Each action checks your role against four modules: properties, sales, rentals and clients. Buttons you cannot use are hidden. The checks used are create, edit, delete and (for marking commission paid) approve. For example, adding a unit needs properties create, booking a unit needs sales create, and creating a tenant needs rentals create.",
    },
    {
      heading: "Good to know",
      bullets: [
        "This is a frontend-only demo. Data is mock data saved in your browser, so it persists on this device only.",
        "All money is shown in SGD.",
        "Not built: tenant portal, buyer KYC document collection, utility billing, and real WhatsApp, SMS or email delivery (sending is a mock that logs to the timeline).",
      ],
    },
  ],
  pages: [
    {
      id: "properties",
      title: "Properties",
      route: "/properties",
      summary:
        "The unit inventory. View units as a list, a stacking plan, a price list, and a facility maintenance board.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See four summary tiles: total units, Available (with total inventory value), Reserved, and Sold / rented (with sold value).",
            "Switch between four tabs: Units, Stacking plan, Price list, Maintenance.",
            "Add, edit and delete units, bulk-create a building, and export the list to CSV.",
            "Open a unit by clicking its row or name.",
          ],
        },
        {
          heading: "Units tab: search, filter and sort",
          bullets: [
            "Search matches unit name, site, buyer name and tenant name.",
            "Filter by Status (All, Available, Reserved, Sold, Rented, Under Maintenance) and by Site.",
            "Sort by Name, Price low to high, Price high to low, Floor (highest first) or Size (largest first).",
            "Results are paged, 8 per page. Export downloads units.csv for the rows currently filtered.",
          ],
        },
        {
          heading: "How to add or edit a unit",
          steps: [
            "Choose Add unit (or Edit on a row).",
            "Fill in the fields below and choose Create unit or Save changes.",
          ],
        },
        {
          heading: "Unit fields and validation",
          bullets: [
            "Site: required. Pick from existing sites.",
            "Unit name: required, at least 3 characters. The convention is Site - #05-12 (floor then unit number).",
            "Floor: 0 or more. Size (sqft): at least 1. Bedrooms and Bathrooms: 0 or more.",
            "Facing: required text (for example North).",
            "Price (SGD): at least 1.",
            "Status: any of the five unit statuses. Description: optional.",
          ],
        },
        {
          heading: "How to bulk-create units",
          steps: [
            "Choose Bulk create and pick the Site / building.",
            "Set From floor, To floor and Units per floor.",
            "Set Size, Bedrooms, Bathrooms, Base price and Premium per floor.",
            "Choose Create units.",
          ],
          bullets: [
            "Units per floor must be 1 to 40. To floor cannot be lower than From floor.",
            "Unit names follow Site - #FF-NN (for example Site - #03-02). Names that already exist are skipped and the count is reported.",
            "Price rises per floor: base price plus premium times the number of floors above the start floor.",
            "Facing cycles North, East, South, West across units on a floor. New units are Available.",
          ],
        },
        {
          heading: "Stacking plan tab",
          body:
            "A building grid with floors as rows (highest at the top) and units as colour-coded cells showing the unit suffix and bedroom count.",
          bullets: [
            "Pick the Building from the dropdown. Status counts for that building appear as chips.",
            "Click a cell to see status, price, layout, buyer and tenant.",
            "If you have edit permission, change the status right from the popup, or choose Open unit.",
            "The grid scrolls sideways on small screens.",
          ],
        },
        {
          heading: "Price list tab",
          bullets: [
            "Lists every unit with size, price and PSF (price divided by size, rounded).",
            "Search by name and filter by site. 10 per page. Export downloads price-list.csv.",
            "Set price opens a form with New price (required, at least 1) and an optional Reason. The change is saved and logged in the unit's price history.",
            "Saving the same price as now does nothing.",
          ],
        },
        {
          heading: "Maintenance tab",
          body:
            "Facility work orders for units. The same board appears on each unit page, filtered to that unit.",
          bullets: [
            "Search by title, unit or reporter, and filter by status.",
            "Statuses move in order: open, assigned, in-progress, resolved. The button on each row reads Assign, Start work or Resolve and moves it to the next status.",
            "New request fields: Unit (required), Title (required, 3+ characters), Description, Priority (low, medium, high), Reported by (required), and optional Assign to. If you fill Assign to, the request starts as assigned, otherwise open.",
            "Delete is available if you have delete permission, with undo.",
          ],
        },
        {
          heading: "Permissions",
          bullets: [
            "Add unit and Bulk create need properties create.",
            "Edit, Set price, status changes and advancing maintenance need properties edit.",
            "Delete needs properties delete.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Delete shows a confirmation and offers undo.",
            "Changing a unit's status here does not create or cancel bookings or leases. Use Sales and Rentals for those.",
          ],
        },
      ],
    },
    {
      id: "properties-unit",
      title: "Unit detail",
      route: "/properties/[unitId]",
      summary:
        "Everything about one unit: status, pricing, specifications, price history, bookings, and maintenance.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Change the unit status from the Status dropdown (edit permission).",
            "Open a Quotation, start a booking with Book unit (shown only when the unit is Available and you have sales create), Edit, or Delete.",
            "Read the overview: price, size, price per sqft, bedrooms and bathrooms, facing, buyer, tenant (links to the tenant page when found) and tenure.",
            "Edit specifications and finishes, view price history and bookings, and manage the unit's maintenance requests.",
          ],
        },
        {
          heading: "How to edit specifications",
          steps: [
            "Choose Edit in the Specs and finishes card.",
            "Fill Building / block, Tenure, Completion year, Finishes, Amenities (comma separated), Photo placeholders (comma separated), and Virtual tour URL.",
            "Save. Amenities show as tags and the tour URL shows as a link.",
          ],
          note: {
            tone: "info",
            text: "The Photos and floor plan card shows placeholders only. Real image upload is not built.",
          },
        },
        {
          heading: "Quotation",
          bullets: [
            "Enter Prepared for, a Discount (SGD) and a Down payment (%, 5 to 90).",
            "Net price is list price minus discount (never below zero). The preview shows the down payment and then 12 equal monthly instalments.",
            "Print / save PDF opens a print window. Allow pop-ups if it is blocked. The quotation states it is indicative and valid 14 days.",
          ],
        },
        {
          heading: "Price history and bookings",
          bullets: [
            "Price history shows a line chart and a list of dated changes with their notes. Changes come from the Price list tab.",
            "Bookings lists booking buyers for this unit with their booking status.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Deleting a unit returns you to the list. It offers undo.",
            "If the unit id does not exist you see a Unit not found page with a link back.",
          ],
        },
      ],
    },
    {
      id: "sales",
      title: "Sales",
      route: "/sales",
      summary:
        "The sales workspace with three tabs: the lead pipeline kanban, funnel and forecast analytics, and agents with commission.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Capture leads and move them through the pipeline stages.",
            "Book an available unit directly from a lead.",
            "Review conversion, funnel and forecast numbers.",
            "Manage agents and track and mark commission.",
          ],
        },
        {
          heading: "Pipeline tab: stages",
          body:
            "Leads sit in seven stages, in order: Lead, Contacted, Site visit, Negotiation, Booked, Contracted, Handover.",
          bullets: [
            "Search matches name, email and phone. Filter by Source: website, agent, walk-in, referral.",
            "Each card shows name, a colour-coded score tag (80+ green, 50 to 79 yellow, below 50 red), source, budget, interested unit and agent.",
            "Drag a card to a column on desktop. Every card also has a Move to... menu, which is how you move cards on mobile where dragging is awkward.",
            "Moving a lead into Booked needs an interested unit that is still Available. Otherwise you see Pick an available unit first. If valid, the New booking dialog opens with the lead details filled in.",
            "Moving between other stages simply updates the stage.",
          ],
          note: {
            tone: "tip",
            text: "Booking a lead also happens automatically along the way: creating the booking marks the lead Booked, signing the agreement marks it Contracted, and completing the sale marks it Handover.",
          },
        },
        {
          heading: "How to capture a lead",
          steps: [
            "Choose Capture lead (sales create).",
            "Fill Name, Phone, Email, Source, Lead score, Budget, Interested unit and Agent, plus Notes.",
            "Choose Add lead. New leads start in the Lead stage.",
          ],
          bullets: [
            "Name: 2+ characters. Phone: 6+ characters. Email: must be valid.",
            "Lead score: 0 to 100. Budget: 0 or more (SGD).",
            "Interested unit lists only Available units. Agent lists all agents. Both can be None.",
            "If the email or phone matches another lead you see a possible-duplicate warning. You can still save.",
          ],
        },
        {
          heading: "Funnel and forecast tab",
          bullets: [
            "Sales value: total price of all non-cancelled bookings, with the booking count.",
            "Collected: sum of instalments marked Paid.",
            "Conversion: leads in Booked, Contracted or Handover divided by all leads, as a percentage.",
            "Weighted pipeline: each lead's budget times its stage probability, added up. Probabilities: Lead 5%, Contacted 15%, Site visit 30%, Negotiation 55%, Booked 85%, Contracted 95%, Handover 100%.",
            "Conversion funnel: for each stage, the number of leads that reached that stage or a later one.",
            "Sales forecast: next 6 months. Collections are unpaid, non-cancelled instalments by due month, with overdue amounts rolled into the current month. Weighted pipeline is spread over 6 months (the first 3 months weighted higher than the last 3). It excludes leads already at Handover.",
          ],
        },
        {
          heading: "Agents and commission tab",
          bullets: [
            "Agents table: name and agency, commission rate, deals, sales value, commission earned and unpaid.",
            "Add or edit an agent: Name (2+), Agency (required), Phone (6+), Email (valid), Commission rate (0 to 10 percent), Status (Active or Inactive). Only Active agents can be picked on a new booking.",
            "Commission = net sale price multiplied by the agent's rate. Net sale price is the booking total after discount. Cancelled bookings are excluded.",
            "The Commission ledger lists each commissionable booking with its amount and Paid or Pending. Mark paid and Undo need sales approve permission.",
          ],
        },
        {
          heading: "Permissions",
          bullets: [
            "Capture lead and Add agent: sales create.",
            "Edit leads, drag or move cards, edit agents: sales edit.",
            "Delete lead or agent: sales delete.",
            "Mark commission paid: sales approve.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Forecast figures are indicative estimates built from mock data, not accounting numbers.",
            "Buyer KYC document collection is not built.",
          ],
        },
      ],
    },
    {
      id: "sales-bookings",
      title: "Bookings",
      route: "/sales/bookings",
      summary:
        "Create bookings and move each through reservation, agreement and payment to a completed sale.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Create a booking, advance it step by step, cancel it, print a quote for its unit, and export to CSV.",
            "Search by buyer, unit or site. Filter by status (Active, Completed, Cancelled). Sort by Newest, Highest value or Buyer name. 8 per page.",
            "Each row shows buyer, unit, date, total and percent paid, agent (or Direct) and stage.",
            "Arriving from a unit's Book unit button opens the New booking dialog with that unit selected.",
          ],
        },
        {
          heading: "How to create a booking",
          steps: [
            "Choose New booking (sales create).",
            "Pick an Available unit. The list shows price.",
            "Enter Buyer name, Phone and Email, optional Agent (or Direct sale), Discount and Reservation fee.",
            "Set the payment plan (see below) and review the live schedule preview.",
            "Choose Reserve unit.",
          ],
          bullets: [
            "Buyer name: 2+ characters. Phone: 6+ characters. Email: valid. Discount and Reservation fee: 0 or more. Reservation fee defaults to 5,000.",
            "Total price = unit price minus discount (never below zero).",
            "Creating the booking sets the unit to Reserved with the buyer's name, builds the payment schedule, and marks the linked lead as Booked.",
          ],
        },
        {
          heading: "Payment plan fields",
          bullets: [
            "Down payment (%): 5 to 90, default 20.",
            "Plan type: Equal instalments or Construction milestones.",
            "Number of instalments (equal plans only): 1 to 36, default 12.",
            "Months between payments: 1 to 12.",
            "First payment due: required date, default one month from today.",
            "The first schedule row is the down payment, due on the first payment date. Later rows follow at the chosen month gap. Any rounding difference is added to the last row so the schedule always adds up to the total.",
          ],
        },
        {
          heading: "Workflow: reservation, agreement, payment",
          body:
            "Each active booking has a stage tag and one action button that moves it to the next stage.",
          steps: [
            "Reservation: the booking starts here. Button: Sign SPA. The unit is Reserved.",
            "SPA signed: the Sale and Purchase Agreement is signed. Button: Start payments. The linked lead becomes Contracted.",
            "Payment schedule: the schedule is active and payments are recorded on the Installments page. Button: Complete sale.",
            "Complete sale marks the booking Completed, sets the unit to Sold, and moves the linked lead to Handover.",
          ],
          note: {
            tone: "info",
            text: "Booking statuses are Active, Completed and Cancelled. Stage names appear only while a booking is Active.",
          },
        },
        {
          heading: "Cancel and delete",
          bullets: [
            "Cancel (sales edit, active bookings only) asks for confirmation, marks the booking Cancelled, cancels all instalments that are not yet Paid, and releases the unit to Available.",
            "Delete (sales delete) appears for bookings that are not Active and offers undo.",
            "Quote opens the quotation preview for the booked unit.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "The reservation fee is recorded on the booking but is not added to the instalment schedule.",
            "The booking total, discount and plan label are stored at creation. Use Rebuild plan on the Installments page to change the schedule later.",
          ],
        },
      ],
    },
    {
      id: "sales-installments",
      title: "Installments",
      route: "/sales/installments",
      summary:
        "Payment schedules for every booking: record payments, rebuild a plan, and watch overdue amounts.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See four tiles: Collected, Outstanding, Overdue (with the instalment count), and Active plans.",
            "Track Plan progress per active booking: paid count, amount paid against total, and a progress bar.",
            "Search by buyer or unit, filter by Status (Pending, Paid, Overdue, Cancelled) and by Booking, and export installments.csv. 10 per page, sorted by due date.",
          ],
        },
        {
          heading: "Overdue",
          body:
            "An instalment that is Pending or Partial and past its due date is shown as Overdue automatically. You do not need to change anything. Cancelled instalments are left out of the tiles.",
        },
        {
          heading: "How to record a payment",
          steps: [
            "Choose Record payment on an unpaid instalment (sales edit).",
            "Confirm the Payment date (default today).",
            "Choose Mark as paid.",
          ],
          bullets: [
            "The instalment becomes Paid with that date. A message shows how many instalments remain, or that the plan is fully paid.",
            "Paid and Cancelled instalments have no Record payment button.",
          ],
        },
        {
          heading: "Equal versus milestone plans",
          bullets: [
            "Equal instalments: the amount after the down payment is split into equal parts. You choose how many (1 to 36) and the gap in months. Rows are labelled Instalment 1, 2, 3 and so on.",
            "Construction milestones: the amount after the down payment is split across five stages with weights 10, 20, 15, 15 and 20. Stages are Foundation complete, Structure complete, Roofing complete, Interior fit-out and Completion (TOP).",
            "Down payment is always first and is a percentage of the total (5 to 90).",
          ],
        },
        {
          heading: "How to rebuild a plan",
          steps: [
            "Choose Rebuild plan on a booking card (sales edit).",
            "Set the down payment percentage, plan type, number of instalments, gap and first due date. The preview is based on the amount still unpaid.",
            "Choose Rebuild schedule.",
          ],
          note: {
            tone: "warning",
            text: "Paid instalments are kept. All unpaid instalments for that booking are removed and replaced by the new schedule, which covers the total minus what is already paid.",
          },
        },
        {
          heading: "Mobile",
          body:
            "On small screens the table becomes cards showing buyer, instalment number, amount, due date and status, with the same Record payment button.",
        },
      ],
    },
    {
      id: "rentals",
      title: "Rentals",
      route: "/rentals",
      summary:
        "Run lettings: tenants and leases, rental applications, rent collection, tenant maintenance, and occupancy.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Read four tiles: Active leases, Expiring in 3 months, Monthly rent (sum of non-terminated leases) and Overdue rent.",
            "Use five tabs: Tenants, Applications, Rent collection, Maintenance and Occupancy.",
          ],
        },
        {
          heading: "Tenants tab",
          bullets: [
            "Search by tenant, unit or email. Filter by Status: Active, Expiring soon, Expired, Terminated. Sort by Name, Highest rent or Lease end. 8 per page.",
            "Status is worked out from the lease end date: Terminated if terminated, Expired if the end date has passed, Expiring if it ends within 3 months, otherwise Active.",
            "Click a tenant to open the tenant page. Edit and Delete are on each row.",
          ],
        },
        {
          heading: "How to create a tenant and lease",
          steps: [
            "Choose New tenant (rentals create).",
            "Fill the fields below and choose Create lease.",
          ],
          bullets: [
            "Tenant name: 2+ characters. Phone: 6+. Email: valid.",
            "Unit: required. Choose from Available or already Rented units.",
            "Lease start and Lease end: both required. Defaults are today and 12 months later.",
            "Monthly rent: at least 1. It defaults to 0.5 percent of the unit price. Security deposit: 0 or more.",
            "Creating the lease also creates a lease record, sets the unit to Rented with the tenant's name, and opens a Held deposit.",
          ],
        },
        {
          heading: "Applications tab: screening workflow",
          body:
            "A kanban board with four stages: Application, Screening, Approved, Rejected.",
          steps: [
            "Choose New application (rentals create). Fill Applicant (2+ chars), Phone, Email, an Available unit, Proposed rent (at least 1) and monthly income.",
            "Move the card to Screening. Credit check starts as pending and ID as pending.",
            "In Screening use Credit pass or Credit fail, and Verify ID.",
            "Move to Approved. This is allowed only if Credit check is pass and ID is verified. Otherwise you see Complete screening first.",
            "When allowed, the lease form opens with the applicant and unit filled in. Creating the lease sets the card to Approved and the unit to Rented.",
          ],
          bullets: [
            "Cards can be dragged on desktop and moved with the Move to... menu on every card, which is what you use on mobile.",
            "Rejected needs no checks. Delete is available with rentals delete.",
          ],
        },
        {
          heading: "Rent collection tab",
          bullets: [
            "Tiles: Collected, Pending, Overdue and Late fees accrued (5 percent of overdue rent).",
            "Search by tenant, unit or month. Filter by Pending, Paid or Overdue. Export rent-payments.csv. Newest due date first.",
            "Generate schedules creates monthly invoices for every non-terminated tenant (rentals create).",
            "Record (rentals edit) marks an invoice Paid on the date you pick.",
          ],
        },
        {
          heading: "Rent schedule and late fee rules",
          bullets: [
            "Generate schedule makes one invoice per calendar month from the lease start month through the lease end month, each due on the 5th, for the tenant's monthly rent. Months that already exist are skipped, so it is safe to run again.",
            "Late fee = 5 percent of the invoice amount, rounded, if the due date is in the past. It is shown on overdue rows.",
            "When you record an overdue payment you can tick Charge late fee. If ticked, a separate Late fee invoice for that month is added already marked Paid.",
          ],
        },
        {
          heading: "Occupancy tab and rent roll CSV",
          bullets: [
            "Occupancy = Rented units divided by (Rented plus Available units), as a percentage. Under Maintenance, Reserved and Sold units are not counted as rentable.",
            "Tiles: Occupancy, Rented units, Vacant units, and Monthly rent roll with the annualised figure (monthly times 12).",
            "Occupancy by site is a bar chart. Vacant units lists Available units with size.",
            "Rent roll lists tenants who are not terminated with rent, deposit and lease end. Export CSV downloads rent-roll.csv with lease id, tenant, unit, rent, deposit, start, end and status.",
          ],
        },
        {
          heading: "Maintenance tab",
          body:
            "The same board as on Properties, but for tenant requests. Statuses go open, assigned, in-progress, resolved. Needs rentals create to log and rentals edit to advance.",
        },
        {
          heading: "Good to know",
          bullets: [
            "Not built: tenant portal and utility billing. Payments are recorded by staff only.",
            "Delete tenant shows a confirmation and offers undo.",
          ],
        },
      ],
    },
    {
      id: "rentals-tenant",
      title: "Tenant detail",
      route: "/rentals/[tenantId]",
      summary:
        "One tenant's lease: lifecycle, renew and terminate, rent schedule, deposit, maintenance and move-in and move-out checklists.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Renew lease, Edit, or Terminate (rentals edit, not available once terminated).",
            "Work through the tabs: Lease, Rent schedule, Deposit, Maintenance, Checklists.",
            "Read days until expiry and the three expiry reminders.",
          ],
        },
        {
          heading: "Lease lifecycle stepper",
          bullets: [
            "Five steps: Application, Screening, Lease, Renewal, Termination.",
            "The bar highlights up to Lease while the lease is active, up to Renewal when it is expiring or expired, and up to Termination once terminated.",
            "A line below says how many days remain until expiry, how long ago it expired, or that the lease was terminated.",
            "Reminder cards show dates 90, 60 and 30 days before expiry. A reminder is marked Reminder due once that date has passed, otherwise Scheduled.",
          ],
        },
        {
          heading: "How to renew a lease",
          steps: [
            "Choose Renew lease.",
            "Set Extend by (months), 1 to 60, default 12, and New monthly rent (at least 1).",
            "Choose Renew.",
          ],
          bullets: [
            "The lease end date moves forward by that many months from the current end date, the rent changes, and status returns to Active.",
            "The lease record is updated to match.",
          ],
        },
        {
          heading: "How to terminate a lease",
          steps: [
            "Choose Terminate and confirm.",
          ],
          bullets: [
            "The tenant and lease are marked Terminated and the unit is freed to Available (tenant and buyer labels are cleared).",
            "A Held deposit record is created if there was none, with the note Pending move-out inspection, so the deposit can be settled.",
          ],
        },
        {
          heading: "Rent schedule tab",
          bullets: [
            "Generate rent schedule (rentals create) creates the monthly invoices for this tenant, due on the 5th, skipping months that exist.",
            "The table is the same as Rent collection but limited to this tenant: tiles, search, status filter, export, Record payment with optional late fee (5 percent of the invoice).",
          ],
        },
        {
          heading: "Deposit tab",
          bullets: [
            "Shows Held (the security deposit), Deductions and Refundable (held minus deductions, never below zero).",
            "Add deduction takes an amount greater than 0 and a Reason. Deductions add up.",
            "The Refund button shows the refundable amount. If there are deductions the deposit becomes partial-refund, otherwise refunded. Once refunded, no further changes are offered.",
          ],
        },
        {
          heading: "Checklists tab",
          bullets: [
            "Move-in inspection: Keys and access cards handed over, Meter readings recorded, Inventory list signed, Photos of unit condition taken, Utilities account transferred.",
            "Move-out inspection: Keys and access cards returned, Final meter readings recorded, Damage inspection completed, Cleaning verified, Deposit deductions agreed.",
            "Tick items to record progress. A counter shows how many are complete. Ticking needs rentals edit.",
          ],
        },
        {
          heading: "Maintenance tab",
          body:
            "Tenant requests for this tenant and unit, with the reporter defaulting to the tenant's name.",
        },
        {
          heading: "Good to know",
          bullets: [
            "Utility billing and a tenant self-service portal are not built.",
            "Edit changes name, contact, unit, dates, rent and deposit but does not create new records.",
          ],
        },
      ],
    },
    {
      id: "clients",
      title: "Clients",
      route: "/clients",
      summary:
        "The CRM list with four tabs: Clients, Follow-ups, Opportunities and Templates.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See tiles: Clients, Active, Leads and Lifetime value.",
            "Add, edit and delete clients, import from CSV, export to CSV and merge duplicates.",
            "Work follow-ups, the opportunities kanban and message templates across all clients.",
          ],
        },
        {
          heading: "Clients tab: search, filter, sort",
          bullets: [
            "Search matches contact name, company, email and tags.",
            "Filter by Type (Buyer, Tenant, B2B client, Investor) and Status (Active, Lead, Inactive).",
            "Sort by Company, Highest value or Longest client. 8 per page.",
            "Export downloads clients.csv (name, company, email, phone, type, status, owner) for the filtered rows.",
            "Click a row to open the client page.",
          ],
        },
        {
          heading: "How to add a client",
          steps: [
            "Choose New client (clients create).",
            "Fill in the fields below and choose Create client.",
          ],
          bullets: [
            "Company: 2+ characters. Primary contact: 2+ characters. Email: valid. Phone: 6+ characters.",
            "Client type: Buyer, Tenant, B2B client or Investor. Status: Lead, Active or Inactive.",
            "Account manager: required, chosen from organisation users. This is the owner.",
            "Tags: comma separated text, shown as tags and searchable.",
            "Industry, Company type, UEN, Address and Notes are optional.",
            "The primary contact is added to the client's contacts list automatically.",
            "A warning appears if the email or company name matches an existing client. You can still save.",
          ],
        },
        {
          heading: "How to import clients from CSV",
          steps: [
            "Choose Import (clients create).",
            "Choose a .csv file, or Use sample, or paste CSV text.",
            "Review the preview. Each row is tagged Ready, Duplicate or Invalid.",
            "Choose Import to add the Ready rows.",
          ],
          bullets: [
            "The first line must be a header with these columns: name, company, email, phone, type. Type defaults to b2b when empty.",
            "A row is Invalid if name is empty or email is not valid. It is a Duplicate if the email already exists. Both kinds are skipped.",
            "Imported clients get status Lead, owner Unassigned, the tag Imported and the note Imported from CSV. If company is blank the name is used.",
          ],
        },
        {
          heading: "Duplicates and merge",
          bullets: [
            "When two or more clients share the same email, company name (ignoring case) or phone, a yellow banner shows how many duplicate groups exist.",
            "Open it to review. Merge into first keeps the first client and moves in the other's contacts (skipping the same email), projects, documents, activity logs, project count and lifetime value, then deletes the other client.",
          ],
          note: {
            tone: "warning",
            text: "Merging deletes the second client record. Check the pair before you confirm.",
          },
        },
        {
          heading: "Follow-ups tab",
          bullets: [
            "Lists every open follow-up across all clients, soonest first, with the client link and a status: Overdue, Due today or Upcoming.",
            "Done (clients edit) completes the follow-up and also marks its linked task as Done.",
          ],
        },
        {
          heading: "Opportunities tab",
          body:
            "A deals kanban with five stages: Prospecting, Proposal, Negotiation, Won, Lost. The header shows open pipeline value across deals that are not Won or Lost.",
          bullets: [
            "New opportunity needs a Title (3+ characters), a Client, a Value (0 or more) and an Expected close date. New deals start in Prospecting and take the client's account manager as owner.",
            "Drag cards between columns, or use the Move to... menu on each card, which also works on mobile.",
            "Edit and Delete are on each card. Moving needs clients edit.",
          ],
        },
        {
          heading: "Templates tab",
          bullets: [
            "Templates have a Name (2+), Channel (Email, WhatsApp or SMS), Subject (email only) and a Message (5+ characters).",
            "The text {{name}} in the message is replaced with the contact name when sending.",
            "Send picks a client, shows a preview, and logs a mock message. Nothing is delivered for real.",
          ],
        },
        {
          heading: "Permissions",
          bullets: [
            "Create (New client, Import, New opportunity, New template): clients create.",
            "Edit, follow-up Done, moving opportunities: clients edit.",
            "Delete: clients delete.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Not built: real WhatsApp, SMS or email sending.",
            "Deleting a client shows a confirmation and offers undo.",
          ],
        },
      ],
    },
    {
      id: "clients-client",
      title: "Client detail",
      route: "/clients/[clientId]",
      summary:
        "One client: company details, contacts, activity timeline, opportunities, communications and documents.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See the client's status, type and tags at the top.",
            "Log activity (clients create), Edit (clients edit) or Delete (clients delete).",
            "Use six tabs: Overview, Contacts, Activity, Opportunities, Communication, Documents.",
          ],
        },
        {
          heading: "Overview",
          bullets: [
            "Company card: industry, company type, UEN, account manager, client since, lifetime value, address and notes.",
            "Satisfaction (NPS): buttons for scores 0 to 10. Click one to save it (clients edit). The chosen score is highlighted.",
            "Follow-ups: the open follow-ups for this client only, with Done.",
            "Projects: linked projects with their status, each linking to the project page.",
          ],
        },
        {
          heading: "Contacts",
          steps: [
            "Choose Add contact (clients edit).",
            "Fill Name (2+), Role (required), Email (valid) and Phone (6+).",
            "Save. Use Edit or Remove on a contact later.",
          ],
          bullets: [
            "Tick Primary contact or Decision maker on a card. Only one contact can be primary at a time. Ticking another clears the first.",
            "The first contact added to an empty list becomes primary.",
            "Remove asks for confirmation.",
          ],
        },
        {
          heading: "Activity timeline",
          steps: [
            "Choose Log activity.",
            "Pick Type: call, email, meeting or note. Enter a Title (2+ characters), Notes and the Date (default today).",
            "Optionally set a Follow-up reminder date.",
            "Choose Log activity.",
          ],
          bullets: [
            "The timeline lists entries newest first, with type, date and notes. Older logged history from the client record is shown too.",
            "Follow-ups that create tasks: setting a follow-up date also creates a task in the Tasks module titled Follow up: and the company name. It is To do, medium priority, assigned to the client's account manager and due on the follow-up date.",
            "A follow-up shows pending or overdue until you click Done. Done marks the follow-up and its task as done.",
          ],
        },
        {
          heading: "Opportunities",
          body:
            "The same kanban as on the Clients page, but limited to this client. New opportunities here have the client already selected.",
        },
        {
          heading: "Communication",
          body:
            "Message templates with a Send button. When you send from a client page the client is already chosen. Sending is a mock: the message is added to the Activity timeline as an email or note, and a confirmation toast appears.",
        },
        {
          heading: "Documents",
          body:
            "A read-only list of documents on the client record, with name, date, type and status.",
        },
        {
          heading: "Good to know",
          bullets: [
            "Deleting the client returns you to the list and offers undo.",
            "If the client id does not exist you see Client not found with a link back.",
            "Document upload and real message delivery are not built.",
          ],
        },
      ],
    },
  ],
}
