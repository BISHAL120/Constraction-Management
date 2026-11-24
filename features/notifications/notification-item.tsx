"use client"

import Link from "next/link"
import {
  RiAlarmWarningLine,
  RiCoinsLine,
  RiDeleteBin6Line,
  RiFileCheckLine,
  RiInformationLine,
  RiMailLine,
  RiMailOpenLine,
  RiTaskLine,
  type RemixiconComponentType,
} from "@remixicon/react"
import { Chip } from "@/components/base/badges/chip"
import { IconButton } from "@/components/base/buttons/icon-button"
import { useFormatDate } from "@/lib/format"
import type { NotificationType } from "@/types/organization-ext"
import { cx } from "@/utils/cx"
import type { FeedItem } from "./use-alerts"

export const TYPE_META: Record<NotificationType, { label: string; icon: RemixiconComponentType }> = {
  task: { label: "Task", icon: RiTaskLine },
  payment: { label: "Payment", icon: RiCoinsLine },
  approval: { label: "Approval", icon: RiFileCheckLine },
  alert: { label: "Alert", icon: RiAlarmWarningLine },
  info: { label: "Update", icon: RiInformationLine },
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.round(hrs / 24)
  return days < 60 ? `${days}d ago` : ""
}

interface Props {
  item: FeedItem
  onToggleRead: (item: FeedItem) => void
  onDelete: (item: FeedItem) => void
}

export function NotificationItem({ item, onToggleRead, onDelete }: Props) {
  const fmtDate = useFormatDate()
  const meta = TYPE_META[item.type]
  const Icon = meta.icon
  const ago = timeAgo(item.createdAt)

  return (
    <li
      className={cx(
        "flex gap-3 rounded-3xl border border-border-button-default p-4",
        item.read ? "bg-background-primary-default" : "bg-background-secondary-default",
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          item.severity === "high"
            ? "bg-status-rose-background text-status-rose-text"
            : "bg-background-tertiary-default text-foreground-icon-secondary",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {!item.read && <span className="size-2 shrink-0 rounded-full bg-accent-600" aria-label="Unread" />}
          <h3 className={cx("min-w-0 text-body-medium text-text-primary", item.read && "text-text-secondary")}>
            {item.title}
          </h3>
          <Chip variant="caption" color="soft">
            {meta.label}
          </Chip>
          {item.source === "derived" && (
            <Chip variant="caption" color="purple">
              Auto
            </Chip>
          )}
        </div>
        <p className="break-words text-body-regular text-text-secondary">{item.message}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-medium text-text-tertiary">
          <span>{ago ? `${ago} · ${fmtDate(item.createdAt)}` : fmtDate(item.createdAt)}</span>
          {item.url && (
            <Link href={item.url} className="text-accent-600 hover:underline" onClick={() => !item.read && onToggleRead(item)}>
              Open
            </Link>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <IconButton
            icon={item.read ? RiMailLine : RiMailOpenLine}
            size="small"
            aria-label={item.read ? "Mark as unread" : "Mark as read"}
            onClick={() => onToggleRead(item)}
          />
        <IconButton icon={RiDeleteBin6Line} size="small" aria-label="Delete notification" onClick={() => onDelete(item)} />
      </div>
    </li>
  )
}
