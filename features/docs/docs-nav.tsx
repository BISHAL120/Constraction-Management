"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cx } from "@/utils/cx"

export interface NavModule {
  id: string
  title: string
  pages: { id: string; title: string }[]
}

/** Sidebar tree: modules with their pages as anchors. Used inline (lg+) and inside the mobile drawer. */
export function DocsNav({ modules, onNavigate }: { modules: NavModule[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Documentation" className="space-y-4">
      <Link
        href="/docs"
        onClick={onNavigate}
        className={cx(
          "block rounded-xl px-3 py-2 text-body-medium transition",
          pathname === "/docs" ? "bg-background-secondary-default text-text-primary" : "text-text-secondary hover:bg-background-secondary-hover",
        )}
      >
        Overview
      </Link>
      {modules.map((m) => {
        const active = pathname === `/docs/${m.id}`
        return (
          <div key={m.id} className="space-y-1">
            <Link
              href={`/docs/${m.id}`}
              onClick={onNavigate}
              className={cx(
                "block rounded-xl px-3 py-2 text-body-medium transition",
                active ? "bg-background-secondary-default text-text-primary" : "text-text-primary hover:bg-background-secondary-hover",
              )}
            >
              {m.title.split(":")[0]}
            </Link>
            {active ? (
              <ul className="ms-3 space-y-0.5 border-s border-separator-border ps-2">
                {m.pages.map((p) => (
                  <li key={p.id}>
                    <a
                      href={`/docs/${m.id}#${p.id}`}
                      onClick={onNavigate}
                      className="block rounded-lg px-2 py-1.5 text-body-2-regular text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary"
                    >
                      {p.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )
      })}
    </nav>
  )
}
