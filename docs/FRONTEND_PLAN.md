# Frontend completion plan (BoardUI + mock data)

Goal: finish the frontend per `feature&functionality.md`. Everything is interactive against persisted mock data, and fully responsive on mobile (≥360px), tablet and desktop. Design system: **BoardUI** (full migration off shadcn). BoardUI Pro components are not licensed, so build those from scratch with BoardUI tokens.

Branch: `feat/frontend-completion`. Nobody commits; the lead reviews and commits.

## Phases

| Phase | Owner | Scope |
|-------|-------|-------|
| 0 Foundation (done) | lead | BoardUI install + tokens, Inter, `lib/store` (zustand + localStorage), `lib/crud.ts`, `components/crud/*`, toasts, StoreHydrator |
| 1 Shell + shared | agent `shell` | Sidebar, top bar (notification bell, command palette, role switcher, theme toggle, user menu), mobile drawer nav, `features/shared/*` rebuilt on BoardUI (same prop APIs), dashboard |
| 2 Modules (parallel) | agents `core`, `ops`, `commercial`, `admin` | See ownership below |
| 3 Integration | lead | Remove `components/ui`, `styles/legacy-shadcn.css`, shadcn deps. Build, lint, responsive QA |

## Module ownership (disjoint file sets)

- **shell**: `components/app-sidebar.tsx`, `components/top-bar.tsx`, `components/theme-provider.tsx`, `app/(main)/layout.tsx`, `app/(main)/dashboard/**`, `features/dashboard/**`, `features/shared/**`, `lib/store/session.ts` (role switcher + permissions helper `can(role, module, action)`).
- **core**: sites, projects (+tasks, kanban, gantt, change orders, RFIs, risks, site diary), map, team, workers (attendance, payroll, certifications, leave). Routes: `app/(main)/{sites,projects,map,team,workers}/**`, features of the same names.
- **ops**: materials, budget (cost codes, invoices, payables/receivables, S-curve), vendors (+tendering, ratings), documents (upload mock, versions), tasks (approvals, snags with photos). Routes: `{materials,budget,vendors,documents,tasks}`.
- **commercial**: properties (stacking plan), sales (lead pipeline kanban, bookings, installment builder), rentals (lease lifecycle, maintenance requests), clients (CRM: contacts, activity timeline, follow-ups). Routes: `{properties,sales,rentals,clients}`.
- **admin**: reports (real catalogue derived from stores, CSV export), notifications (read state, filters), organization (users CRUD, roles/permissions matrix, settings that work, audit log, currency/units/timezone prefs). Routes: `{reports,notifications,organization}`.

## Rules for every agent

1. Read `docs/FRONTEND_CONVENTIONS.md` first. `AGENTS.md` says Next.js 16 differs from training data. `node_modules/next/dist/docs/` is not installed here, so stay with the patterns already in `app/`, and use `params` as the existing pages do. If unsure, check `node_modules/next/dist/**/*.d.ts`.
2. Touch only your owned files. New shared types go in new files (`types/<module>-ext.ts`). New store slices go in `lib/store/<module>.ts`. Never edit `lib/store/index.ts`, `styles/*`, `components/base/**`, `components/foundations/**`.
3. Do not run `pnpm build` or `pnpm dev` (concurrent runs clobber `.next`). Verify with `pnpm typecheck` and `pnpm lint`. Fix errors in your files only.
4. Do not run git commands that change state.
5. Delete the old shadcn imports (`@/components/ui/*`) from every file you own. The end state has zero imports from `components/ui`.
6. Mobile-first: every page must work at 360px with no horizontal page scroll. Tables become stacked cards below `md`. Dialogs become full-width, and filters collapse.

## Definition of done per module

- Every list: search, filters, sort, pagination, empty state, loading skeleton.
- Every entity: create, edit, delete-with-undo, status workflow where the feature doc lists one.
- Every mutation toasts. Derived numbers (totals, progress, utilisation) are computed from the stores, not hardcoded.
- `pnpm typecheck` clean for the files owned.
