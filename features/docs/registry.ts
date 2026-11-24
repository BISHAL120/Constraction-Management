import { admin } from "./content/admin"
import { commercial } from "./content/commercial"
import { core } from "./content/core"
import { dashboardShell } from "./content/dashboard-shell"
import { gettingStarted } from "./content/getting-started"
import { operations } from "./content/operations"
import type { DocModule } from "./types"

/** Order here is the order in the docs sidebar. */
export const DOC_MODULES: DocModule[] = [gettingStarted, dashboardShell, core, operations, commercial, admin]

export const getDocModule = (id: string) => DOC_MODULES.find((m) => m.id === id)
