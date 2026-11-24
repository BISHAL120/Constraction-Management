"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import {
  RiAlertLine,
  RiBellLine,
  RiCheckboxCircleLine,
  RiFileList3Line,
  RiInformationLine,
  RiMoneyDollarCircleLine,
  RiNotificationOffLine,
} from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { IconButton } from "@/components/base/buttons/icon-button"
import { Popover, PopoverTrigger } from "@/components/base/popover/popover"
import { useNotifications } from "@/lib/store"
import type { Notification } from "@/types/notifications"
import { cx } from "@/utils/cx"

const ICONS: Record<Notification["type"], typeof RiBellLine> = {
  task: RiCheckboxCircleLine,
  payment: RiMoneyDollarCircleLine,
  approval: RiFileList3Line,
  alert: RiAlertLine,
  info: RiInformationLine,
}

function ago(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? "" : formatDistanceToNow(d, { addSuffix: true })
}

/** Top-bar bell with a live unread count from the notifications store. */
export function NotificationBell() {
  const router = useRouter()
  const items = useNotifications((s) => s.items)
  const update = useNotifications((s) => s.update)

  const sorted = useMemo(
    () => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8),
    [items],
  )
  const unread = items.filter((n) => !n.read).length

  const markAllRead = () => items.filter((n) => !n.read).forEach((n) => update(n.id, { read: true }))

  return (
    <PopoverTrigger>
      <span className="relative inline-flex">
        <IconButton icon={RiBellLine} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} />
        {unread > 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute -end-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-caption-2-semibold text-white"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </span>
      <Popover placement="bottom end" aria-label="Notifications" className="w-96" dialogClassName="gap-0 p-0">
        {({ close }) => (
          <>
            <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
              <div className="flex flex-col">
                <h2 className="text-body-medium text-text-primary">Notifications</h2>
                <p className="text-caption-1-medium text-text-secondary">
                  {unread === 0 ? "You're all caught up" : `${unread} unread`}
                </p>
              </div>
              <Button size="xs" variant="ghost" onClick={markAllRead} disabled={unread === 0}>
                Mark all read
              </Button>
            </div>
            <div className="max-h-[min(24rem,60dvh)] overflow-y-auto px-1.5 pb-1.5">
              {sorted.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                  <RiNotificationOffLine className="size-6 text-foreground-icon-tertiary" aria-hidden />
                  <p className="text-body-2-regular text-text-secondary">No notifications yet.</p>
                </div>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {sorted.map((n) => {
                    const Icon = ICONS[n.type] ?? RiBellLine
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => {
                            update(n.id, { read: true })
                            close()
                            if (n.relatedUrl) router.push(n.relatedUrl)
                          }}
                          className="flex w-full items-start gap-3 rounded-2lg p-2.5 text-start outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-background-secondary-default">
                            <Icon className="size-4 text-foreground-icon-secondary" aria-hidden />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex items-center gap-2">
                              <span className={cx("min-w-0 truncate text-body-2-medium", n.read ? "text-text-secondary" : "text-text-primary")}>
                                {n.title}
                              </span>
                              {!n.read && <span className="size-2 shrink-0 rounded-full bg-accent-500" aria-label="Unread" />}
                            </span>
                            <span className="line-clamp-2 text-body-2-regular text-text-secondary">{n.message}</span>
                            <span className="text-caption-1-medium text-text-tertiary">{ago(n.createdAt)}</span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
            <div className="border-t border-separator-border p-2">
              <Link
                href="/notifications"
                onClick={close}
                className="flex min-h-9 items-center justify-center rounded-2lg text-body-2-medium text-text-secondary outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                View all notifications
              </Link>
            </div>
          </>
        )}
      </Popover>
    </PopoverTrigger>
  )
}
