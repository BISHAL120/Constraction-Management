"use client"

import { useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  RiBook2Line,
  RiCheckLine,
  RiMenuLine,
  RiMoonLine,
  RiRestartLine,
  RiSearchLine,
  RiSettings3Line,
  RiSunLine,
  RiUserLine,
} from "@remixicon/react"
import { Avatar } from "@/components/base/avatar/avatar"
import { IconButton } from "@/components/base/buttons/icon-button"
import {
  Dropdown,
  DropdownDivider,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown"
import { Kbd } from "@/components/base/kbd/kbd"
import { AlertDialog } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { CommandMenu } from "@/components/command-menu"
import { NotificationBell } from "@/components/notification-bell"
import { resetAllStores } from "@/lib/store"
import { useSession } from "@/lib/store/session"
import { UserRole } from "@/types"

const user = { name: "Alex Developer", email: "alex@construmange.sg", initials: "AD" }

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const dark = mounted && resolvedTheme === "dark"
  return (
    <IconButton
      icon={dark ? RiSunLine : RiMoonLine}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    />
  )
}

function UserMenu() {
  const router = useRouter()
  const role = useSession((s) => s.role)
  const setRole = useSession((s) => s.setRole)
  const [open, setOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <>
      <Dropdown isOpen={open} onOpenChange={setOpen}>
        <DropdownTrigger
          aria-label="User menu"
          className="flex shrink-0 cursor-pointer items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <Avatar size="lg" initials={user.initials} color="blue" />
        </DropdownTrigger>
        <DropdownPopover aria-label="Account" placement="bottom end" className="w-72 max-w-[calc(100vw-24px)]">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <Avatar size="lg" initials={user.initials} color="blue" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-body-medium text-text-primary">{user.name}</span>
              <span className="truncate text-caption-1-medium text-text-tertiary">{user.email}</span>
            </div>
          </div>
          <DropdownDivider />
          <DropdownGroup label="Viewing as (demo role)">
            {Object.values(UserRole).map((r) => (
              <DropdownItem
                key={r}
                selected={r === role}
                onSelect={() => {
                  setRole(r)
                  toast(`Now viewing as ${r}`, { status: "success" })
                  setOpen(false)
                }}
              >
                <span className="flex-1 text-start">{r}</span>
                {r === role && <RiCheckLine className="size-4 text-foreground-icon-secondary" aria-hidden />}
              </DropdownItem>
            ))}
          </DropdownGroup>
          <DropdownDivider />
          <DropdownGroup>
            <DropdownItem
              onSelect={() => {
                setOpen(false)
                router.push("/organization")
              }}
            >
              <RiUserLine className="size-4 text-foreground-icon-secondary" aria-hidden />
              Profile
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setOpen(false)
                router.push("/organization/settings")
              }}
            >
              <RiSettings3Line className="size-4 text-foreground-icon-secondary" aria-hidden />
              Settings
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setOpen(false)
                router.push("/docs")
              }}
            >
              <RiBook2Line className="size-4 text-foreground-icon-secondary" aria-hidden />
              Documentation
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setOpen(false)
                setConfirmReset(true)
              }}
            >
              <RiRestartLine className="size-4 text-foreground-icon-secondary" aria-hidden />
              Reset demo data
            </DropdownItem>
          </DropdownGroup>
        </DropdownPopover>
      </Dropdown>

      <AlertDialog
        isOpen={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        description="All changes you made (new records, edits, deletions) will be discarded and the original sample data restored."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetAllStores()
          toast("Demo data reset", { status: "success" })
        }}
      />
    </>
  )
}

export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const role = useSession((s) => s.role)

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-separator-border bg-background-full/90 px-4 backdrop-blur md:gap-3 md:px-6">
      <IconButton className="lg:hidden" icon={RiMenuLine} aria-label="Open navigation menu" onClick={onOpenMenu} />

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-label="Search"
        className="hidden h-9 min-w-0 max-w-sm flex-1 cursor-pointer items-center gap-2 rounded-full border border-border-button-default bg-background-primary-default px-3 text-start outline-none transition-colors hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:flex"
      >
        <RiSearchLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
        <span className="flex-1 truncate text-body-regular text-text-placeholder">Search anything...</span>
        <Kbd>Ctrl K</Kbd>
      </button>

      <div className="ms-auto flex items-center gap-2">
        <IconButton className="sm:hidden" icon={RiSearchLine} aria-label="Search" onClick={() => setSearchOpen(true)} />
        <span className="hidden text-caption-1-medium text-text-tertiary md:inline">{role}</span>
        <NotificationBell />
        <ThemeToggle />
        <UserMenu />
      </div>

      <CommandMenu isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  )
}
