export interface DocSection {
  heading: string
  /** Short paragraph(s). Separate paragraphs with a blank line. */
  body?: string
  bullets?: string[]
  /** Step-by-step instructions ("How to ..."). */
  steps?: string[]
  /** Callout shown under the section. */
  note?: { tone: "info" | "warning" | "tip"; text: string }
}

/** One app route (or one tightly related set of tabs) and everything the user can do on it. */
export interface DocPage {
  /** Anchor id, unique within the module, kebab-case. */
  id: string
  title: string
  /** The app route, e.g. "/projects/[projectId]". */
  route: string
  /** One or two sentences: what the page is for. */
  summary: string
  sections: DocSection[]
  /** Roles that can use this page, only if restricted. */
  roles?: string[]
}

export interface DocModule {
  /** URL slug: /docs/<id>. */
  id: string
  title: string
  /** BoardUI/Remix icon name, e.g. "RiMapPinLine". Must exist in @remixicon/react. */
  icon: string
  summary: string
  /** What this module is for and how its parts connect. */
  overview: DocSection[]
  pages: DocPage[]
}
