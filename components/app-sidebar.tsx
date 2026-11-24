"use client"

import type { ComponentType } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  RiBarChartBoxLine,
  RiBox3Line,
  RiBuilding2Line,
  RiBuildingLine,
  RiCloseLine,
  RiContactsBookLine,
  RiDashboardLine,
  RiFileTextLine,
  RiGlobalLine,
  RiHandCoinLine,
  RiKey2Line,
  RiMapPin2Line,
  RiMoneyDollarCircleLine,
  RiNotification3Line,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
  RiTaskLine,
  RiTeamLine,
  RiToolsLine,
  RiTruckLine,
  RiUserSettingsLine,
} from "@remixicon/react"
import { Focusable } from "react-aria-components"
import { Counter } from "@/components/base/badges/counter"
import { IconButton } from "@/components/base/buttons/icon-button"
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip"
import { can, useSession } from "@/lib/store/session"
import { useNotifications } from "@/lib/store"
import { cx } from "@/utils/cx"

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
type ModuleKey = Parameters<typeof can>[1]

interface NavItem {
  label: string
  href: string
  icon: IconComponent
  module: ModuleKey
}

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: RiDashboardLine, module: "dashboard" }],
  },
  {
    label: "Core",
    items: [
      { label: "Sites", href: "/sites", icon: RiMapPin2Line, module: "sites" },
      { label: "Projects", href: "/projects", icon: RiToolsLine, module: "projects" },
      { label: "Map", href: "/map", icon: RiGlobalLine, module: "map" },
      { label: "Team", href: "/team", icon: RiTeamLine, module: "team" },
      { label: "Workers", href: "/workers", icon: RiUserSettingsLine, module: "workers" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Materials", href: "/materials", icon: RiBox3Line, module: "materials" },
      { label: "Budget", href: "/budget", icon: RiMoneyDollarCircleLine, module: "budget" },
      { label: "Vendors", href: "/vendors", icon: RiTruckLine, module: "vendors" },
      { label: "Documents", href: "/documents", icon: RiFileTextLine, module: "documents" },
      { label: "Tasks", href: "/tasks", icon: RiTaskLine, module: "tasks" },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "Properties", href: "/properties", icon: RiBuilding2Line, module: "properties" },
      { label: "Sales", href: "/sales", icon: RiHandCoinLine, module: "sales" },
      { label: "Rentals", href: "/rentals", icon: RiKey2Line, module: "rentals" },
    ],
  },
  {
    label: "CRM",
    items: [{ label: "Clients", href: "/clients", icon: RiContactsBookLine, module: "clients" }],
  },
  {
    label: "Management",
    items: [
      { label: "Reports", href: "/reports", icon: RiBarChartBoxLine, module: "reports" },
      { label: "Notifications", href: "/notifications", icon: RiNotification3Line, module: "notifications" },
      { label: "Organization", href: "/organization", icon: RiBuildingLine, module: "organization" },
    ],
  },
]

/** Flat list of every nav destination (used by the command palette). */
export const NAV_ITEMS = navGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })))

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href="/dashboard"
      className="flex min-w-0 items-center gap-2.5 rounded-xl p-1 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      aria-label="ConstruManage dashboard"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-b from-accent-500 to-accent-600 text-white">
        <RiBuildingLine className="size-4" aria-hidden />
      </span>
      {!collapsed && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-body-medium text-text-primary">ConstruManage</span>
          <span className="truncate text-caption-1-medium text-text-tertiary">Real Estate Platform</span>
        </span>
      )}
    </Link>
  )
}

/** The grouped navigation list. Shared by the desktop rail and the mobile drawer. */
export function SidebarNav({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const role = useSession((s) => s.role)
  const unread = useNotifications((s) => s.items.filter((n) => !n.read).length)

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href))

  return (
    <nav aria-label="Main" className="flex flex-col gap-4">
      {navGroups.map((group) => {
        const items = group.items.filter((i) => can(role, i.module, "view"))
        if (items.length === 0) return null
        return (
          <div key={group.label} className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-2 pb-1 text-caption-1-semibold text-text-tertiary">{group.label}</span>
            )}
            {items.map((item) => {
              const active = isActive(item.href)
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  className={cx(
                    "flex min-h-10 items-center gap-2 rounded-2lg p-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    collapsed ? "w-10 justify-center" : "w-full justify-between",
                    active
                      ? "bg-linear-to-b from-accent-500 to-accent-600 shadow-nav-selected"
                      : "hover:bg-background-secondary-hover",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <item.icon
                      className={cx("size-5 shrink-0", active ? "text-white" : "text-foreground-icon-secondary")}
                      aria-hidden
                    />
                    {!collapsed && (
                      <span className={cx("truncate text-body-medium", active ? "text-white" : "text-text-secondary")}>
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!collapsed && item.module === "notifications" && unread > 0 && (
                    <Counter color={active ? "primary" : "neutral"}>{unread}</Counter>
                  )}
                </Link>
              )
              return collapsed ? (
                <TooltipTrigger key={item.href} delay={200}>
                  <Focusable>{link}</Focusable>
                  <Tooltip placement="right">{item.label}</Tooltip>
                </TooltipTrigger>
              ) : (
                <div key={item.href}>{link}</div>
              )
            })}
          </div>
        )
      })}
    </nav>
  )
}

/** Desktop (lg+) collapsible rail. */
export function AppSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className={cx(
        "sticky top-0 hidden h-dvh shrink-0 p-3 pe-0 lg:block",
        "transition-[width] duration-300 ease-in-out",
        collapsed ? "w-[72px]" : "w-[272px]",
      )}
    >
      <div className="flex h-full flex-col gap-3 overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar">
        <div className={cx("flex items-center gap-2", collapsed ? "flex-col" : "justify-between")}>
          <Brand collapsed={collapsed} />
          <IconButton
            size="small"
            icon={collapsed ? RiSidebarUnfoldLine : RiSidebarFoldLine}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={onToggle}
          />
        </div>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 [scrollbar-width:none]">
          <SidebarNav collapsed={collapsed} />
        </div>
      </div>
    </aside>
  )
}

/** Contents of the mobile/tablet drawer. */
export function MobileNavContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3">
      <div className="flex items-center justify-between gap-2">
        <Brand collapsed={false} />
        <IconButton size="small" icon={RiCloseLine} aria-label="Close menu" onClick={onClose} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav onNavigate={onClose} />
      </div>
    </div>
  )
}
