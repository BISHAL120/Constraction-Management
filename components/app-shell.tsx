"use client"

import { useState, useSyncExternalStore, type ReactNode } from "react"
import { AppSidebar, MobileNavContent } from "@/components/app-sidebar"
import { Drawer } from "@/components/base/drawer/drawer"
import { TopBar } from "@/components/top-bar"

const STORAGE_KEY = "cm:sidebar-collapsed"

const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}
const readCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1"
  } catch {
    return false
  }
}

/** Responsive frame: collapsible rail at lg+, off-canvas drawer below. */
export function AppShell({ children }: { children: ReactNode }) {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const toggle = () => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? "0" : "1")
    } catch {}
    listeners.forEach((cb) => cb())
  }

  return (
    <div className="flex min-h-dvh bg-background-full">
      <AppSidebar collapsed={collapsed} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setDrawerOpen(true)} />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      <Drawer placement="start" size="sm" aria-label="Navigation" isOpen={drawerOpen} onOpenChange={setDrawerOpen}>
        <MobileNavContent onClose={() => setDrawerOpen(false)} />
      </Drawer>
    </div>
  )
}
