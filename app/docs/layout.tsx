import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { RiBook2Line } from "@remixicon/react"
import { DocsHeader } from "@/features/docs/docs-header"
import { DocsNav } from "@/features/docs/docs-nav"
import { DOC_MODULES } from "@/features/docs/registry"

export const metadata: Metadata = {
  title: "ConstruManage Docs",
  description: "Documentation for every route and feature of the ConstruManage construction and real estate CRM.",
}

export default function DocsLayout({ children }: { children: ReactNode }) {
  const modules = DOC_MODULES.map((m) => ({ id: m.id, title: m.title, pages: m.pages.map((p) => ({ id: p.id, title: p.title })) }))
  const index = DOC_MODULES.flatMap((m) =>
    m.pages.map((p) => ({
      moduleId: m.id,
      moduleTitle: m.title,
      pageId: p.id,
      title: p.title,
      route: p.route,
      haystack: [p.title, p.route, p.summary, ...p.sections.map((s) => s.heading)].join(" ").toLowerCase(),
    })),
  )
  return (
    <div className="min-h-dvh bg-background-full text-text-primary">
      <DocsHeader
        modules={modules}
        index={index}
        brand={
          <Link href="/docs" className="flex items-center gap-2 text-headline-semibold">
            <span className="flex size-8 items-center justify-center rounded-xl bg-accent-600 text-white">
              <RiBook2Line className="size-4" aria-hidden />
            </span>
            <span className="hidden sm:inline">ConstruManage Docs</span>
          </Link>
        }
      />
      <div className="mx-auto flex w-full max-w-[96rem] gap-8 px-4 py-6 md:px-6">
        <aside className="sticky top-24 hidden h-[calc(100dvh-7rem)] w-64 shrink-0 overflow-auto pe-2 lg:block">
          <DocsNav modules={modules} />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
