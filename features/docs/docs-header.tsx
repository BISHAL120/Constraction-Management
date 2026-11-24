"use client"

import { useState, type ReactNode } from "react"
import { useTheme } from "next-themes"
import { RiArrowRightUpLine, RiMenuLine, RiMoonLine, RiSunLine } from "@remixicon/react"
import { Button, ButtonLink } from "@/components/base/buttons/button"
import { Drawer } from "@/components/base/drawer/drawer"
import { DocsNav, type NavModule } from "./docs-nav"
import { DocsSearch, type SearchEntry } from "./docs-search"

export function DocsHeader({ modules, index, brand }: { modules: NavModule[]; index: SearchEntry[]; brand: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-separator-border bg-background-full/90 px-4 backdrop-blur md:px-6">
        <Button variant="secondary" iconOnly leadingIcon={RiMenuLine} aria-label="Open documentation menu" className="lg:hidden" onClick={() => setOpen(true)} />
        {brand}
        <div className="ms-auto flex min-w-0 flex-1 items-center justify-end gap-2">
          <div className="hidden min-w-0 flex-1 justify-end sm:flex">
            <DocsSearch index={index} />
          </div>
          <Button
            variant="secondary"
            iconOnly
            leadingIcon={resolvedTheme === "dark" ? RiSunLine : RiMoonLine}
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          />
          <ButtonLink href="/dashboard" variant="primary" trailingIcon={RiArrowRightUpLine} className="hidden sm:inline-flex">
            Open app
          </ButtonLink>
        </div>
      </header>
      <div className="border-b border-separator-border px-4 py-2 sm:hidden">
        <DocsSearch index={index} />
      </div>
      <Drawer placement="start" size="sm" aria-label="Documentation menu" isOpen={open} onOpenChange={setOpen}>
        <div className="overflow-auto p-4">
          <ButtonLink href="/dashboard" variant="primary" trailingIcon={RiArrowRightUpLine} className="mb-4 w-full justify-center">
            Open app
          </ButtonLink>
          <DocsNav modules={modules} onNavigate={() => setOpen(false)} />
        </div>
      </Drawer>
    </>
  )
}
