import Link from "next/link"
import * as Remix from "@remixicon/react"
import type { ComponentType } from "react"
import { SectionBlock } from "@/features/docs/doc-blocks"
import { DOC_MODULES } from "@/features/docs/registry"

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>
const iconFor = (name: string): IconType => (Remix as unknown as Record<string, IconType>)[name] ?? Remix.RiBookOpenLine

export default function DocsHome() {
  const routeCount = DOC_MODULES.reduce((n, m) => n + m.pages.length, 0)
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-display-4-semibold text-text-primary">Documentation</h1>
        <p className="max-w-3xl text-body-regular text-text-secondary">
          ConstruManage is a construction and real estate developer CRM. These pages explain every module, route and feature, how the parts connect, and
          what is mock or not built yet. {DOC_MODULES.length} sections, {routeCount} documented pages.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DOC_MODULES.map((m) => {
          const Icon = iconFor(m.icon)
          return (
            <Link
              key={m.id}
              href={`/docs/${m.id}`}
              className="group space-y-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5 transition hover:border-border-button-hover hover:shadow-card"
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="text-title-3-semibold text-text-primary">{m.title}</h2>
              <p className="text-body-regular text-text-secondary">{m.summary}</p>
              <p className="text-caption-1-medium text-text-tertiary">{m.pages.length} pages</p>
            </Link>
          )
        })}
      </div>
      {DOC_MODULES[0]?.overview.length ? (
        <div className="space-y-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
          {DOC_MODULES[0].overview.map((s, i) => (
            <SectionBlock key={`${s.heading}-${i}`} section={s} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
