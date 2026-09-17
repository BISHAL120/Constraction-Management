"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  MapPin,
  HardHat,
  Users,
  UserCog,
  Package,
  DollarSign,
  Building2,
  Handshake,
  Key,
  Truck,
  FileText,
  ClipboardCheck,
  BarChart3,
  Bell,
  Building,
  ContactRound,
  Globe,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const navGroups = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Core",
    items: [
      { label: "Sites", href: "/sites", icon: MapPin },
      { label: "Projects", href: "/projects", icon: HardHat },
      { label: "Map", href: "/map", icon: Globe },
      { label: "Team", href: "/team", icon: Users },
      { label: "Workers", href: "/workers", icon: UserCog },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Materials", href: "/materials", icon: Package },
      { label: "Budget", href: "/budget", icon: DollarSign },
      { label: "Vendors", href: "/vendors", icon: Truck },
      { label: "Documents", href: "/documents", icon: FileText },
      { label: "Tasks", href: "/tasks", icon: ClipboardCheck },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "Properties", href: "/properties", icon: Building2 },
      { label: "Sales", href: "/sales", icon: Handshake },
      { label: "Rentals", href: "/rentals", icon: Key },
    ],
  },
  {
    label: "CRM",
    items: [
      { label: "Clients", href: "/clients", icon: ContactRound },
    ],
  },
  {
    label: "Management",
    items: [
      { label: "Reports", href: "/reports", icon: BarChart3 },
      { label: "Notifications", href: "/notifications", icon: Bell },
      { label: "Organization", href: "/organization", icon: Building },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard"
    return pathname.startsWith(href)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/dashboard" />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Building className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">ConstruManage</span>
                <span className="truncate text-xs text-muted-foreground">
                  Real Estate Platform
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(item.href)
                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.label}
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/organization/settings" />}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="size-6 rounded-lg">
                <AvatarFallback className="rounded-lg bg-primary/10 text-primary">
                  AD
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Alex Developer</span>
                <span className="truncate text-xs text-muted-foreground">
                  Owner
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
