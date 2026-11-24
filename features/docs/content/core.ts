import type { DocModule } from "../types"

export const core: DocModule = {
  id: "core",
  title: "Core: sites, projects, map, team, workers",
  icon: "RiBookOpenLine",
  summary:
    "The day-to-day heart of the app: the sites you build on, the projects at each site, the tasks that drive progress, the map that shows where everything is, and the teams and workers who do the work.",
  overview: [
    {
      heading: "How the pieces fit together",
      body:
        "A Site is a physical place (a plot or development). A Project is a piece of work at one site, for example Foundation or Interior fit-out. A Project holds Tasks, milestones, change orders, RFIs and risks, and it has a list of assigned Workers and one responsible Team. A Team is a crew of Workers with a lead. A Worker is one person with a daily wage, skills, attendance, payroll and certifications.\n\nSite -> Project -> Task is the chain that produces progress numbers. Project -> Worker (and Project -> Team) is the chain that produces people numbers. The Map simply plots sites and projects using their coordinates.",
      bullets: [
        "A project must pick a site when it is created. The site page lists every project at that site.",
        "Tasks belong to exactly one project. Only workers assigned to the project can be picked as a task assignee.",
        "Workers are assigned to projects from the project's Team tab. Teams are assigned to a project in the team form (Current project) and on the project form (Team).",
        "Sites, projects, teams and workers can all be archived (hidden, not deleted) and restored later.",
      ],
    },
    {
      heading: "Numbers that are calculated for you",
      bullets: [
        "Project progress = completed tasks divided by all tasks that are not cancelled, rounded to a whole percent. A project with no tasks shows its recorded progress. A project marked Completed always shows 100%.",
        "Project spent = the larger of the project's recorded cost and the total of expenses logged against the project name (Budget module).",
        "Budget used = spent divided by budget, as a percent. It shows 0% when the budget is zero.",
        "Site progress = the average progress of its projects, weighted by each project's budget. Site budget and spent use the larger of the site's own figure and the sum of its projects. Site worker count is the number of distinct workers across its projects.",
        "Days remaining or Days overdue = days between today and the expected end date (turns into Days overdue after the date passes).",
        "Payroll = days worked x daily wage + overtime pay, where overtime pay = (daily wage / 8) x 1.5 x overtime hours. See the Workers page for details.",
      ],
    },
    {
      heading: "Who can do what",
      body:
        "Buttons only appear when your role allows the action. The modules checked are sites, projects, team and workers, each with view, create, edit, delete and (for change orders and leave) approve. By default Owner and Admin can do everything, Site Manager can do everything in these modules, Team Lead can view, create and edit, and Accountant, Worker and Client roles are view only (Client sees projects but not sites, team or workers). An admin can change the matrix in Organization > Roles.",
      note: {
        tone: "tip",
        text: "Use the role switcher in the app to try other roles. Missing buttons usually mean the current role lacks the permission, not that the feature is missing.",
      },
    },
    {
      heading: "Good to know for all core pages",
      bullets: [
        "Data is mock data stored in your browser (local storage). It survives a refresh but is not shared with other people or devices. Use Reset demo data to return to the starting data.",
        "Delete shows a confirmation and then a toast with Undo. Undo puts the record back in its original position.",
        "Deleting a site, project, team or worker removes only that record. It does not remove related records automatically, so check linked items first.",
        "Money is shown in Singapore dollars (SGD).",
        "On phones, lists switch to stacked cards, tab bars scroll sideways, and wide grids (attendance, skills, timeline) scroll horizontally.",
      ],
    },
  ],
  pages: [
    {
      id: "sites",
      title: "Sites",
      route: "/sites",
      summary:
        "All construction sites as cards with progress, project and worker counts and budget used. Create, edit, archive and delete sites here.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See four summary tiles: Active sites, Under construction, Average progress and Total budget (archived sites are excluded).",
            "Search, filter, sort and page through sites (9 per page).",
            "Open a site by clicking its name.",
            "Create a new site with the New site button.",
            "Use the card menu to Edit, Archive or Restore, or Delete a site.",
          ],
        },
        {
          heading: "Filters and views",
          bullets: [
            "Search looks at name, city, address and state.",
            "Status filter: Planning, Under Construction, Completed, Handed Over, On Hold.",
            "City filter is built from the cities of your sites.",
            "Sort by Name, Progress (highest first), Budget (highest first) or End date (earliest first).",
            "Show archived switch adds archived sites back to the list; they carry an Archived badge.",
          ],
        },
        {
          heading: "How to create or edit a site",
          steps: [
            "Click New site (or choose Edit from a card menu).",
            "Fill in the details. Name, address and city need at least 2 characters, the region at least 1.",
            "Pick a status and enter the budget, start date and estimated end date. The end date cannot be before the start date.",
            "Optionally drop a pin: click the map, drag the pin, or type latitude (-90 to 90) and longitude (-180 to 180).",
            "Click Create site or Save changes.",
          ],
        },
        {
          heading: "Fields",
          bullets: [
            "Site name (required), Address, City, Region / state.",
            "Status: Planning, Under Construction, Completed, Handed Over or On Hold.",
            "Budget (SGD), Start date, Estimated end, Description.",
            "Latitude and Longitude (optional). Without them the site pin is placed at the average of its projects' pins.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Progress, project count, worker count and spent on each card are calculated from the site's projects, tasks and expenses. A new site with no projects shows its own stored figures (zero).",
            "Archiving only hides the site from the default list and the map. Delete removes it and offers Undo.",
            "On a phone the cards stack in a single column.",
          ],
          note: {
            tone: "info",
            text: "Needs permission on the sites module: create for New site, edit for Edit and Archive, delete for Delete.",
          },
        },
      ],
    },
    {
      id: "site-detail",
      title: "Site detail",
      route: "/sites/[siteId]",
      summary:
        "One site in depth: headline numbers plus five tabs for the overview, its projects, the site diary, progress photos and the safety incident log.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Edit, Archive or Restore, and Delete the site from the page header.",
            "Read four tiles: Progress (weighted across projects), Budget used (with spent of budget), Projects / workers, and Days remaining or Days overdue with the end date.",
            "Switch between the Overview, Projects, Diary, Photos and Safety tabs.",
            "If the link points to a site that no longer exists, a Site not found message appears with a link back.",
          ],
        },
        {
          heading: "Overview tab",
          bullets: [
            "About this site: description, start date, estimated end, budget and spent.",
            "Location: a map with the site pin. If the site has no coordinates the pin comes from its projects; if neither exist you are asked to edit the site and drop a pin.",
          ],
        },
        {
          heading: "Projects tab",
          bullets: [
            "Cards for every project at this site with status, progress bar, percent complete and spent / budget.",
            "Click a card to open the project.",
            "To add a project here, create one from Projects and choose this site.",
          ],
        },
        {
          heading: "Diary tab (site diary)",
          body: "A dated daily log for the site. Newest first by default, 5 entries per page.",
          bullets: [
            "Search across work done, delays, author and date. Sort newest or oldest first.",
            "Add entry, Edit and Delete (with Undo) per entry.",
            "Each entry shows weather icon and temperature, headcount on site, work done and, in red, any delay.",
          ],
          steps: [
            "Open the Diary tab and click Add entry.",
            "Set the date (defaults to today), Logged by, weather (Sunny, Cloudy, Hazy, Rain, Storm), temperature, and headcount on site.",
            "Describe the Work done (at least 3 characters). Add Delays or issues if there were any.",
            "Click Save.",
          ],
          note: {
            tone: "info",
            text: "Validation: date, author (2+ characters) and work done (3+ characters) are required; temperature must be between 10 and 50 C.",
          },
        },
        {
          heading: "Photos tab",
          body: "A timeline of progress photos grouped by date, newest date first.",
          bullets: [
            "Add photo records a caption, area or block, date taken, who took it and a tile colour from 0 to 7.",
            "Click a photo tile to view it larger with its caption, area, date and author.",
            "Delete removes a photo (needs the delete permission) and offers Undo.",
          ],
          note: {
            tone: "warning",
            text: "Photos are mock. No file is uploaded or stored; a coloured placeholder tile with an image icon is saved instead.",
          },
        },
        {
          heading: "Safety tab (incidents)",
          body: "The safety incident log for this site. The tab badge shows how many incidents are not yet Closed.",
          bullets: [
            "Filter by severity: Low, Medium, High, Critical.",
            "Report adds an incident; Edit and Delete are in each card's menu.",
            "Fields: Title, Type (Near miss, First aid, Injury, Property damage, Unsafe act), Severity, Status (Open, Investigating, Closed), Date, Reported by, What happened, Corrective action (optional).",
            "Incidents are sorted newest first.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Diary, photos and incidents are stored per site in your browser only.",
            "Adding, editing and deleting on these tabs follows the sites permissions: create to add, edit to change, delete to remove.",
            "Tabs scroll sideways on a narrow screen.",
          ],
        },
      ],
    },
    {
      id: "projects",
      title: "Projects",
      route: "/projects",
      summary:
        "Every project with live progress and budget. Switch between cards and a table, filter, quick edit, duplicate, archive or delete.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See tiles for Projects, In progress, Total budget and Budget used (with the amount spent). Archived projects are not counted.",
            "Create a project with New project.",
            "Open a project by clicking its name.",
            "Use the row or card menu for Quick edit, Duplicate as template, Archive or Restore, and Delete.",
          ],
        },
        {
          heading: "Filters and views",
          bullets: [
            "Search covers name, site, team, work type and location.",
            "Status filter: Not Started, In Progress, On Hold, Completed, Cancelled.",
            "Type filter (work type): Construction, Plumbing, Electrical, Interior, Painting, Landscaping, Roofing, HVAC.",
            "Site filter lists all sites.",
            "Sort by Name, Progress, Budget or End date. 9 projects per page.",
            "Archived switch includes archived projects.",
            "Card and Table views: the toggle appears on medium screens and larger. Phones always show cards.",
          ],
        },
        {
          heading: "Quick edit",
          body: "A small dialog for the three things that change most: status, expected end date and budget.",
          steps: [
            "Open the menu on a project and choose Quick edit.",
            "Choose a status from the allowed next steps (the current status plus its valid transitions), or change the end date or budget (budget at least 1).",
            "Click Save. If the status move is blocked, a message explains why and nothing is saved.",
          ],
        },
        {
          heading: "Duplicate as template",
          bullets: [
            "Creates a copy named with (copy) after the name, status Not Started, progress 0 and spent 0.",
            "Copies the budget, dates, location and assigned workers; milestones are copied but reset to pending; activity log starts empty.",
            "Copies every task that is not cancelled as a fresh Issued task with the same title, description, priority, assignee and due date.",
            "A toast offers an Open link to the new project. Needs create permission.",
          ],
        },
        {
          heading: "Archive and delete",
          bullets: [
            "Archive hides the project from the default list, the map and the totals; Restore brings it back.",
            "Delete asks for confirmation, then shows an Undo toast. Tasks, change orders and other records of that project are not removed.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Progress on every card is calculated from tasks; spent is calculated from expenses.",
            "Permissions on the projects module: create for New project and Duplicate, edit for Quick edit and Archive, delete for Delete.",
          ],
        },
      ],
    },
    {
      id: "project-new",
      title: "New project",
      route: "/projects/new",
      summary: "A two-card form to create a project. After saving you land on the new project's page to add tasks, milestones and workers.",
      sections: [
        {
          heading: "How to create a project",
          steps: [
            "Click New project on the Projects page.",
            "In Details, enter the name, work type, status, site, client, team, budget, dates, description and client expectations.",
            "In Location, enter the address, then click the map, drag the pin or type latitude and longitude. Use the site location copies the chosen site's pin.",
            "Click Create project. You are taken to the project page.",
          ],
        },
        {
          heading: "Fields and validation",
          bullets: [
            "Project name: required, at least 3 characters.",
            "Work type: required (default Construction). Status: defaults to Not Started.",
            "Site: required. Client and Team are optional.",
            "Budget (SGD): at least 1.",
            "Start date and Expected end: required; the end cannot be before the start.",
            "Description: at least 3 characters. Client expectations: optional.",
            "Address / location: at least 2 characters. Latitude from -90 to 90, longitude from -180 to 180 (defaults to central Singapore).",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "A new project starts with progress 0, spent 0, no milestones, no workers and an empty activity log. Progress then follows the tasks you add.",
            "The site name and team name are saved onto the project at the time you save. Renaming a site later does not rename it on existing projects.",
            "Cancel returns to the previous page without saving.",
            "Needs create permission on projects.",
          ],
        },
      ],
    },
    {
      id: "project-detail",
      title: "Project detail",
      route: "/projects/[projectId]",
      summary:
        "The control room for one project: status workflow, headline numbers and eight tabs covering overview and milestones, tasks (kanban), timeline (Gantt), change orders, RFIs, risks, team and activity.",
      sections: [
        {
          heading: "Header actions",
          bullets: [
            "Status selector: lists the current status and only the statuses you may move to.",
            "Quick edit, Edit (full form), Duplicate, Archive or Restore, and Delete.",
            "Header tiles: Progress (with tasks done of total), Budget used (spent of budget), Open tasks (Issued plus In Progress) and Days remaining or Days overdue.",
          ],
        },
        {
          heading: "Status workflow and its guards",
          body: "A project moves through statuses along fixed paths. A move outside these paths is refused with an error message.",
          bullets: [
            "Not Started can go to In Progress or Cancelled.",
            "In Progress can go to On Hold, Completed or Cancelled.",
            "On Hold can go to In Progress or Cancelled.",
            "Completed can only be re-opened to In Progress.",
            "Cancelled can only go back to Not Started.",
            "Guard: to Complete a project it must have no open tasks. Every Issued or In Progress task has to be Completed or Cancelled first; the message tells you how many are open.",
            "Completing sets progress to 100. Returning to Not Started sets progress to 0.",
          ],
          note: {
            tone: "warning",
            text: "The guards apply to the status selector, Quick edit and any status change made from these screens. The full Edit form also has a Status field that saves the value you pick directly, so use the selector or Quick edit when you want the workflow rules enforced.",
          },
        },
        {
          heading: "Overview tab and milestones",
          bullets: [
            "About: description, client (links to the client page), team (links to the team page), start date, expected end, client expectations and an overall progress bar.",
            "Location map with the project pin.",
            "Milestones card: a dated checklist, sorted by due date, showing x of y complete.",
            "Add or Edit a milestone with a name (3+ characters), due date and status (Pending, In progress, Completed). Mark complete is a one-click menu action; Delete offers Undo. Add, Edit and Mark complete need edit permission; Delete needs delete permission.",
            "Milestones also appear as diamonds on the timeline.",
          ],
        },
        {
          heading: "Tasks tab (kanban)",
          body: "Four columns: Issued, In Progress, Completed, Cancelled. This tab is also reachable directly at /projects/[projectId]/tasks.",
          bullets: [
            "Filter by assignee and by priority (Low, Medium, High, Urgent).",
            "Drag a card to another column, or use the card menu Move to ... (works on touch screens where dragging is awkward). Dragging needs edit permission.",
            "Cards show title, priority, due date (red and Overdue when late and not finished), assignee, checklist count, comment count and dependency count.",
            "Moving a task to Completed stamps today as the completed date. Moving it to In Progress or Completed while a task it depends on is unfinished shows a heads-up but still allows the move.",
            "Click a card to open the task drawer.",
          ],
          steps: [
            "Click Add task.",
            "Enter a title (3+ characters) and optional description.",
            "Choose status, priority, assignee (only workers assigned to this project), estimate in hours, start date and due date. Due date is required and cannot be before the start date.",
            "Tick any tasks this one Depends on.",
            "Click Add task. Editing a task keeps a version history whenever the title or description changes.",
          ],
        },
        {
          heading: "Task drawer",
          bullets: [
            "Checklist of sub-tasks: add, tick, remove. Shows done of total with a progress bar.",
            "Dependencies list with each task's status.",
            "Comments thread: write a comment; it is saved with your current role as the author and today's date.",
            "Edit, Delete task and Move to ... buttons.",
          ],
        },
        {
          heading: "Timeline tab (Gantt)",
          body: "A schedule built from the project's tasks and milestones.",
          bullets: [
            "Each task is a bar from its start date (or created date) to its due date, coloured by status. The darker part of the bar is progress: 100% when completed, sub-task share when it has a checklist, otherwise 40% for In Progress and 0% for Issued.",
            "Milestones are diamonds on their due dates. A vertical line marks today.",
            "Arrows connect a task to the tasks it depends on.",
            "Critical path switch highlights the chain of dependent tasks that finishes last.",
            "Month and Week zoom. Click a bar or a task name to open the task drawer, and edit from there.",
            "With no tasks or milestones you see Nothing to schedule.",
          ],
        },
        {
          heading: "Change orders tab",
          body: "Variations to price and schedule. Tiles: Current budget, Approved changes, Pending approval (value and count) and Schedule added (days from approved orders).",
          steps: [
            "Click New change order (create permission).",
            "Enter title, description, requested by, price impact in SGD (negative for savings) and schedule impact in days (0 or more).",
            "Click Save draft, or Save and submit for approval to send it straight to Submitted.",
            "A user with approve permission clicks Approve or Reject on a Submitted order.",
          ],
          bullets: [
            "Statuses: Draft, Submitted, Approved, Rejected. Draft orders can be submitted from the menu.",
            "Approving adds the price impact to the project budget and moves the expected end date later by the schedule impact days. The new budget is shown in the confirmation toast.",
            "Rejecting changes nothing on the project. Decided by and date are recorded.",
            "Approved orders can no longer be edited or deleted.",
          ],
          note: {
            tone: "info",
            text: "This is a cross-module effect: the project's budget and end date change on approval, so budget used, days remaining and the Gantt end date all update.",
          },
        },
        {
          heading: "RFIs tab (requests for information)",
          bullets: [
            "Filter by status: Open, Answered, Closed. Newest first. Open RFIs past their due date are marked overdue.",
            "New RFI: subject, question, raised by, assigned to, response due date. It starts Open.",
            "Answer (or Edit answer) saves the answer and sets the status to Answered. Close ends the RFI. Edit and Delete are also in the menu.",
            "The tab badge counts Open RFIs.",
          ],
        },
        {
          heading: "Risks tab",
          bullets: [
            "Heat map: a 5 by 5 grid of probability against impact showing how many open risks sit in each cell (closed risks are not counted).",
            "Risk register sorted by score. Score = probability x impact, from 1 to 25. Colours: 15 or more rose, 8 to 14 orange, 4 to 7 yellow, below 4 green.",
            "New risk fields: title, description, probability 1-5, impact 1-5, owner, status (Open, Mitigating, Closed) and mitigation plan.",
            "The tab badge counts risks that are not Closed.",
          ],
        },
        {
          heading: "Team tab (assigned workers)",
          bullets: [
            "Lists workers assigned to the project with role, daily wage and their allocation percent on this project.",
            "An Over-allocated badge shows when a worker's total allocation across active projects is above 100%.",
            "Choose a worker and click Assign to add them (inactive workers are not offered). Remove from project offers Undo.",
            "Assigned workers become available as task assignees and count toward the site's worker total.",
          ],
        },
        {
          heading: "Activity tab",
          bullets: [
            "A log of progress notes, issues, approvals, changes and inspections, newest first. Reachable directly at /projects/[projectId]/activity.",
            "Filter by type. Log activity adds an entry (title 3+ characters, details, type, date, by). Delete offers Undo.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Permissions on the projects module: edit for status, quick edit, milestones, workers, RFI answers and activity; create for new tasks, change orders, RFIs and risks; delete for deletions; approve for change order decisions.",
            "The tab bar scrolls sideways on phones; the kanban collapses to one column and the timeline scrolls sideways.",
            "Everything is stored in your browser as mock data.",
          ],
        },
      ],
    },
    {
      id: "project-edit",
      title: "Edit project",
      route: "/projects/[projectId]/edit",
      summary: "The full project form pre-filled with the project's current details.",
      sections: [
        {
          heading: "How to edit a project",
          steps: [
            "Open the project and click Edit (or open /projects/[projectId]/edit).",
            "Change any field. The validation is the same as when creating a project.",
            "Click Save changes. You return to the project page.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Progress, spent, milestones, workers and activity are not on this form; they are managed on the project page.",
            "The Status field here saves directly and does not apply the workflow guards. Use the status selector or Quick edit on the project page for guarded changes.",
            "Site name and team name are refreshed from the site and team you pick.",
            "If the link is wrong you see a Project not found message. Needs edit permission to reach the Edit button.",
          ],
        },
      ],
    },
    {
      id: "project-tasks",
      title: "Project tasks",
      route: "/projects/[projectId]/tasks",
      summary: "A direct link to the project page with the Tasks tab open.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Everything on the Tasks tab of the project page: kanban columns, filters, add and edit tasks, drag and drop, and the task drawer.",
            "Share this link to send someone straight to a project's task board.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Completed tasks drive the project progress percent; cancelled tasks are ignored in that calculation.",
            "See Project detail for the full description of tasks, checklists, dependencies and comments.",
          ],
        },
      ],
    },
    {
      id: "project-activity",
      title: "Project activity",
      route: "/projects/[projectId]/activity",
      summary: "A direct link to the project page with the Activity tab open.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "View the project's activity log, filter it by type and log new entries.",
            "Entry types: progress, issue, approval, change, inspection.",
            "Delete an entry from its menu; an Undo toast appears.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Logging activity needs edit permission; deleting needs delete permission.",
            "The log is separate from the site diary: this one belongs to the project, the diary belongs to the site.",
          ],
        },
      ],
    },
    {
      id: "map",
      title: "Map",
      route: "/map",
      summary: "Sites and projects plotted on one map with a searchable list beside it.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See every non-archived site and project that has coordinates as a pin. Projects are round and coloured by work type; sites are dark.",
            "Pick a location in the list or click a pin to highlight it; the list scrolls to it and shows an Open site or Open project link.",
            "Nearby pins merge into a numbered bubble. Click the bubble to zoom in and split it; zoom and pan with the map controls.",
            "Click empty map space to clear the selection.",
          ],
        },
        {
          heading: "Filters and views",
          bullets: [
            "Search covers project name, site name and location, or site name, city and address.",
            "Status filter (project status) and Work type filter. When either is set, sites are shown only if they have a matching project.",
            "Layer toggle: All, Projects or Sites.",
            "Each list row shows name, site or city, status, progress percent, budget (projects) and a progress bar. Progress uses the same task-based calculation as the project pages.",
            "A selection that is filtered out is dropped automatically.",
          ],
        },
        {
          heading: "Where the pins come from",
          bullets: [
            "A project pin uses the latitude and longitude saved on the project form.",
            "A site pin uses the site's own coordinates; if none, the average of its projects' pins; if none, no pin.",
            "Change a pin by editing the site or project and moving the pin in the location picker.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Map tiles load from an online provider, so the base map needs an internet connection. It follows light and dark theme.",
            "On phones the map sits above the list; on large screens the list is on the left.",
            "Needs view permission on the map module.",
          ],
        },
      ],
    },
    {
      id: "team",
      title: "Teams",
      route: "/team",
      summary: "Crews with their lead, member count, rating and current project, shown as cards.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "See tiles for Teams, Active teams, total Members and Avg performance (archived teams excluded).",
            "Search, filter and sort; 9 teams per page.",
            "Create a team with New team; Edit, Archive or Restore and Delete from the card menu.",
            "Click a team name to open it.",
          ],
        },
        {
          heading: "Filters and views",
          bullets: [
            "Search covers name, lead, specialty, skills and current project.",
            "Status filter: active, idle, completed. Type filter: the eight work types.",
            "Sort by Name, Members (most first) or Performance (highest first).",
            "Archived switch shows archived teams.",
          ],
        },
        {
          heading: "How to create or edit a team",
          steps: [
            "Click New team (or Edit on a card).",
            "Enter a team name (3+ characters), work type and status.",
            "Pick a team lead from the workers and, optionally, the current project.",
            "Write the specialty (3+ characters) and skills separated by commas.",
            "Click Create team or Save changes.",
          ],
          note: {
            tone: "info",
            text: "A new team starts with no members and a performance of 0. Add members from the team page. Choosing a current project sets active projects to 1 on a new team and copies that project's name and site onto the team.",
          },
        },
        {
          heading: "Good to know",
          bullets: [
            "Needs permissions on the team module: create, edit, delete.",
            "Phones show cards in a single column.",
          ],
        },
      ],
    },
    {
      id: "team-detail",
      title: "Team detail",
      route: "/team/[teamId]",
      summary: "One crew: tiles, specialty and skills, current assignment, members, its projects and an activity log.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Edit, Archive or Restore and Delete the team from the header.",
            "Tiles: Members, Performance (average rating), Active projects (projects of this team that are In Progress) and Formed (month and year).",
          ],
        },
        {
          heading: "Tabs",
          bullets: [
            "Overview: specialty, skill tags, the current assignment (links to the project) and the team lead (links to the worker).",
            "Members: the member list with role and rating. Add member, change a member's role, or remove them.",
            "Projects: every project whose team is this team, with status; click to open.",
            "Activity: a log you add to and delete from. Types: progress, issue, milestone, change, training.",
          ],
        },
        {
          heading: "How to add a member",
          steps: [
            "Open the Members tab and click Add member (edit permission).",
            "Choose a worker. Workers already in the team and inactive workers are not offered.",
            "Choose the role in the team: Team Lead, Member or Supervisor.",
            "Click Add.",
          ],
          bullets: [
            "Adding a member updates the worker's own record so their team shows this team, and refreshes the member count.",
            "Make Team Lead, Make Member or Make Supervisor in a member's menu changes their role.",
            "Remove from team clears the team on the worker's record and offers Undo.",
            "The member card copies the worker's contact, rating and up to three skills at the time of adding. Later changes to the worker are not copied back.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Changing the lead in the team form does not add the lead as a member automatically.",
            "A Team not found message shows when the link points to a deleted team.",
          ],
        },
      ],
    },
    {
      id: "workers",
      title: "Workers hub",
      route: "/workers",
      summary:
        "One page with seven tabs for the whole workforce: directory, attendance, payroll, leave, certifications, allocation and skills.",
      sections: [
        {
          heading: "Directory tab",
          bullets: [
            "Tiles: Workers, Assigned, Available and Daily wage bill (what it costs if everyone works one day). Archived workers are excluded.",
            "Search covers name, role, skills, team and current project. Filters: Role (Mason, Electrician, Plumber, Painter, Carpenter, Laborer, Supervisor, Engineer, Architect, Project Manager), Status (available, assigned, on-leave, inactive) and Team.",
            "Sort by Name, Rating, Daily wage or Experience. 10 per page. Archived switch.",
            "Table on larger screens, stacked cards on phones. Click a name to open the worker.",
            "New worker, Edit, Archive or Restore and Delete (with permissions).",
          ],
        },
        {
          heading: "Worker form fields",
          bullets: [
            "Full name (2+ characters), Role, Status (default available).",
            "Phone (5+ characters) and Email (must be a valid email).",
            "Experience in years (0 to 60), Daily wage in SGD (at least 1), Join date (defaults to today).",
            "Team (optional) and Skills separated by commas.",
            "A new worker starts with rating 0 and no attendance, history, documents or certifications.",
          ],
        },
        {
          heading: "Attendance tab",
          body: "Today panel at the top and a monthly grid below.",
          bullets: [
            "Today: every non-inactive worker with their status and times. Clock in records Present with the current time. Clock out records the time and sets overtime to the whole hours worked beyond 9 hours.",
            "Clock out needs a clock in first; a worker cannot clock in twice in one day.",
            "Monthly grid: one row per worker, one cell per day. Click a cell to edit it. Letters: P present, H half day, A absent, L leave, O holiday. Sundays are shaded.",
            "Day editor fields: status, clock in, clock out, overtime hours (0 to 12). Clear this day deletes the record.",
            "Right-hand columns: Days (present counts 1, half day counts 0.5) and OT h (total overtime hours).",
            "Use the arrows to move between months. The grid opens on the latest month that has data.",
          ],
          note: {
            tone: "info",
            text: "Editing needs edit permission. Without it the grid is read only and the clock buttons are hidden.",
          },
        },
        {
          heading: "Payroll tab",
          body: "Monthly pay per worker, computed from attendance.",
          bullets: [
            "Formula: total pay = days worked x daily wage + overtime pay, rounded to a whole dollar.",
            "Overtime pay = (daily wage / 8) x 1.5 x overtime hours. So overtime is paid at one and a half times the hourly rate, where the hourly rate is the daily wage over 8 hours.",
            "Days worked counts present days as 1 and half days as 0.5. Absent, leave and holiday days add no pay.",
            "Calculate from attendance builds payslips for the month chosen in the Period filter (or the latest month with attendance). It skips workers with no attendance that month and inactive workers. New workers get a Pending payslip; Pending payslips are refreshed; Paid or Partial ones are left alone.",
            "Tiles: Total payroll, Paid, Outstanding (total minus paid) and Payslips. They follow the filters.",
            "Filters: Period and Status (Pending, Partial, Paid, Overdue, Cancelled). Search by worker or month. Sort by worker or pay.",
            "Menu: View payslip, Mark paid, Mark partial, Delete. Export CSV downloads the filtered rows (worker, month, work days, daily wage, total pay, status).",
            "Payslip: basic pay (days x wage), overtime and adjustments, gross pay, an estimated 5 percent contribution and net pay, plus absent and leave counts. Print opens the browser print dialog.",
          ],
          note: {
            tone: "warning",
            text: "The 5 percent contribution on the payslip is a flat estimate for display only. It is not a real tax or social-security calculation.",
          },
        },
        {
          heading: "Leave tab",
          bullets: [
            "Tiles: Pending, Approved, Rejected and Days approved.",
            "Filter by status and search by worker, type or reason. Newest start date first.",
            "Request leave: worker, type (Annual, Sick, Unpaid, Emergency), from and to dates (to cannot be before from) and a reason (3+ characters). The number of days counts every day in the range except Sundays. New requests are Pending.",
            "Approve or Reject (needs approve permission) records who decided. Approved requests cannot be deleted; others can (with delete permission).",
          ],
          note: {
            tone: "info",
            text: "Cross-module effect: approving leave writes a Leave record into Attendance for each working day in the range, replacing any existing record for that day and clearing its clock times and overtime. Those days then show as L in the monthly grid and add no pay.",
          },
        },
        {
          heading: "Certifications tab",
          bullets: [
            "Tiles: total, Valid, Expiring in 90 days and Expired. Filter by state and search by worker, certification or issuer. Soonest expiry first.",
            "Add: worker, certification or licence name, issuer, issue date and expiry date (expiry must be after issue). It is saved on the worker's record.",
            "A label shows Valid, Expires in N days (within 90 days) or Expired N days ago.",
            "Renew for 1 year sets the issue date to today and the expiry to one year after the current expiry date. Delete offers Undo.",
            "No certificate files are uploaded; only the details are recorded.",
          ],
        },
        {
          heading: "Allocation tab",
          body: "Shows how each non-inactive worker's time is split across their active projects (not Completed or Cancelled).",
          bullets: [
            "Where no percentage has been set for a project, the remaining share of 100 percent is split evenly between the projects without one.",
            "Pill shows the total: over 100 is Over-allocated (rose), under 60 is Under-allocated (yellow), otherwise Fully utilised (green). Filter by Load.",
            "Edit (edit permission) sets a percent from 0 to 100 for each project; the dialog shows the running total and warns above 100.",
            "A worker only appears on projects they are assigned to. Assign workers on the project's Team tab.",
          ],
        },
        {
          heading: "Skills tab",
          bullets: [
            "A read-only matrix of workers against the 14 most common skills; a dot means the worker has the skill.",
            "Skills are edited on the worker's profile (Overview tab) or in the worker form.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Permissions on the workers module: create for new workers, payroll calculation, leave requests and certifications; edit for attendance, payslip status, renewals, allocation and archive; delete for removals; approve for leave decisions.",
            "Attendance, payroll, leave and allocation data is stored in your browser only.",
            "Tab bar scrolls sideways on phones; the directory switches to cards.",
          ],
        },
      ],
    },
    {
      id: "worker-detail",
      title: "Worker detail",
      route: "/workers/[workerId]",
      summary: "One worker's profile with contact details, skills, history, attendance, payroll, certifications, leave and project allocation.",
      sections: [
        {
          heading: "What you can do",
          bullets: [
            "Edit, Archive or Restore and Delete from the header.",
            "Tiles: Rating, Experience, Daily wage and Allocation (total percent across active projects, with a warning when over 100).",
            "Tabs: Overview, Attendance, Payroll, Certifications, Leave and Projects.",
          ],
        },
        {
          heading: "Overview tab",
          bullets: [
            "Contact: tap-to-call phone, email link, team (links to the team) and current site.",
            "Skills: add a skill with the box and Add button (duplicates are ignored) or click the x on a skill to remove it. Changes save immediately.",
            "Work history: past projects with site, role, dates and performance score.",
          ],
        },
        {
          heading: "Other tabs",
          bullets: [
            "Attendance, Payroll, Certifications and Leave are the same boards as on the Workers hub, filtered to this worker. Leave and certification forms have the worker preselected.",
            "Projects: allocation percent per active project with links to each project. Unassigned workers see a prompt to be assigned from a project's Team tab.",
          ],
        },
        {
          heading: "Good to know",
          bullets: [
            "Rating and work history are read-only data; there is no form to change them.",
            "Archiving hides a worker from the default directory but keeps all their records. Delete removes the worker only.",
            "A Worker not found message appears for an unknown link.",
          ],
        },
      ],
    },
  ],
}
