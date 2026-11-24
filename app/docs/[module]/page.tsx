import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import * as Remix from "@remixicon/react"
import type { ComponentType } from "react"
import { PageArticle, SectionBlock } from "@/features/docs/doc-blocks"
import { DOC_MODULES, getDocModule } from "@/features/docs/registry"

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean }>
const iconFor = (name: string): IconType => (Remix as unknown as Record<string, IconType>)[name] ?? Remix.RiBookOpenLine

export function generateStaticParams() {
  return DOC_MODULES.map((m) => ({ module: m.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module } = await params
  const m = getDocModule(module)
  return { title: m ? `${m.title} · ConstruManage Docs` : "Docs" }
}

export default async function DocModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params
  const m = getDocModule(module)
  if (!m) notFound()
  const i = DOC_MODULES.findIndex((x) => x.id === m.id)
  const prev = DOC_MODULES[i - 1]
  const next = DOC_MODULES[i + 1]
  const Icon = iconFor(m.icon)

  return (
    <div className="flex gap-8">
      <div className="min-w-0 flex-1 space-y-8">
        <header className="space-y-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <h1 className="text-display-4-semibold text-text-primary">{m.title}</h1>
          <p className="max-w-3xl text-body-regular text-text-secondary">{m.summary}</p>
        </header>

        {m.overview.length ? (
          <div className="space-y-6 rounded-3xl border border-border-button-default bg-background-secondary-default p-4 sm:p-6">
            {m.overview.map((s, k) => (
              <SectionBlock key={`${s.heading}-${k}`} section={s} />
            ))}
          </div>
        ) : null}

        <div className="space-y-6">
          {m.pages.map((p) => (
            <PageArticle key={p.id} moduleId={m.id} page={p} />
          ))}
        </div>

        <nav aria-label="Pagination" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prev ? (
            <Link href={`/docs/${prev.id}`} className="rounded-2xl border border-border-button-default p-4 hover:border-border-button-hover">
              <span className="block text-caption-1-medium text-text-tertiary">Previous</span>
              <span className="block text-body-medium text-text-primary">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/docs/${next.id}`} className="rounded-2xl border border-border-button-default p-4 text-end hover:border-border-button-hover">
              <span className="block text-caption-1-medium text-text-tertiary">Next</span>
              <span className="block text-body-medium text-text-primary">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </div>

      <aside className="sticky top-24 hidden h-fit w-56 shrink-0 xl:block">
        <p className="mb-2 text-caption-1-semibold uppercase tracking-wide text-text-tertiary">On this page</p>
        <ul className="space-y-1 border-s border-separator-border">
          {m.pages.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`} className="-ms-px block border-s border-transparent ps-3 py-1 text-body-2-regular text-text-secondary hover:border-text-primary hover:text-text-primary">
                {p.title}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
