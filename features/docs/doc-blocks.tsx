import { Fragment, type ReactNode } from "react"
import { cx } from "@/utils/cx"
import type { DocPage, DocSection } from "./types"

/** Renders `code` and **bold** spans inside a plain string. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={i}
              className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[0.85em] text-text-primary"
            >
              {part.slice(1, -1)}
            </code>
          )
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={i} className="font-semibold text-text-primary">
              {part.slice(2, -2)}
            </strong>
          )
        }
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

const NOTE_STYLES = {
  info: { label: "Note", box: "border-border-button-default bg-background-secondary-default" },
  tip: { label: "Tip", box: "border-accent-600/30 bg-accent-600/10" },
  warning: { label: "Heads up", box: "border-border-error-default/40 bg-background-tertiary-error" },
} as const

export function SectionBlock({ section }: { section: DocSection }) {
  const note = section.note && NOTE_STYLES[section.note.tone]
  return (
    <section className="space-y-3">
      <h3 className="text-headline-semibold text-text-primary">{section.heading}</h3>
      {section.body
        ? section.body.split(/\n\s*\n/).map((p, i) => (
            <p key={i} className="text-body-regular text-text-secondary">
              <Inline text={p} />
            </p>
          ))
        : null}
      {section.steps?.length ? (
        <ol className="space-y-2">
          {section.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-body-regular text-text-secondary">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-caption-1-semibold text-text-primary">
                {i + 1}
              </span>
              <span className="min-w-0">
                <Inline text={step} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}
      {section.bullets?.length ? (
        <ul className="space-y-1.5">
          {section.bullets.map((b, i) => (
            <li key={i} className="flex gap-2.5 text-body-regular text-text-secondary">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-text-tertiary" />
              <span className="min-w-0">
                <Inline text={b} />
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {section.note && note ? (
        <div className={cx("rounded-2xl border p-3.5 text-body-regular text-text-primary", note.box)}>
          <span className="text-body-medium">{note.label}: </span>
          <Inline text={section.note.text} />
        </div>
      ) : null}
    </section>
  )
}

export function PageArticle({ moduleId, page }: { moduleId: string; page: DocPage }) {
  return (
    <article id={page.id} className="scroll-mt-24 space-y-5 rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:p-6">
      <header className="space-y-2">
        <h2 className="text-title-2-semibold text-text-primary">
          <a href={`/docs/${moduleId}#${page.id}`} className="hover:underline">
            {page.title}
          </a>
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <code className="rounded-full bg-background-secondary-default px-2.5 py-1 font-mono text-caption-1-medium text-text-primary">
            {page.route}
          </code>
          {page.roles?.map((r) => (
            <span key={r} className="rounded-full border border-border-button-default px-2 py-0.5 text-caption-1-medium text-text-secondary">
              {r}
            </span>
          ))}
        </div>
        <p className="text-body-regular text-text-secondary">
          <Inline text={page.summary} />
        </p>
      </header>
      <div className="space-y-6">
        {page.sections.map((s, i) => (
          <SectionBlock key={`${s.heading}-${i}`} section={s} />
        ))}
      </div>
    </article>
  )
}

export function Callout({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-border-button-default bg-background-secondary-default p-4 text-body-regular text-text-secondary">{children}</div>
}
