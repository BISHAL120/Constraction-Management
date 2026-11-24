"use client"

import { useMemo, useState } from "react"
import { RiCheckDoubleLine, RiSettings3Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { Pagination } from "@/components/base/pagination/pagination"
import { SearchField } from "@/components/base/search-field/search-field"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { Switch } from "@/components/base/switch/switch"
import { Tab, TabList, Tabs } from "@/components/base/tabs/tabs"
import { toast } from "@/components/base/toast/toast"
import { NOTIFICATION_TYPES } from "@/constants/organization-ext"
import { EmptyBlock } from "@/features/organization/kit/list-table"
import { useInitialLoading } from "@/features/organization/kit/use-loading"
import { Stat } from "@/features/organization/kit/page-kit"
import { useSettings } from "@/lib/store/settings"
import { NotificationItem } from "./notification-item"
import { useNotificationFeed, type FeedItem } from "./use-alerts"

const PAGE_SIZE = 8

export function NotificationList() {
  const { items, unread, setRead, markAllRead, remove, restoreDerived } = useNotificationFeed()
  const loading = useInitialLoading()
  const [filter, setFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [prefsOpen, setPrefsOpen] = useState(false)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length, unread }
    for (const i of items) c[i.type] = (c[i.type] ?? 0) + 1
    return c
  }, [items, unread])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter(
      (i) =>
        (filter === "all" || (filter === "unread" ? !i.read : i.type === filter)) &&
        (!q || i.title.toLowerCase().includes(q) || i.message.toLowerCase().includes(q)),
    )
  }, [items, filter, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const pageItems = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const onDelete = (item: FeedItem) => {
    remove(item)
    if (item.source === "derived") {
      toast("Alert dismissed", {
        status: "success",
        actions: [{ label: "Undo", onClick: () => restoreDerived(item.id) }],
      })
    }
  }

  const tabs = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread" },
    ...NOTIFICATION_TYPES.map((t) => ({ id: t.value, label: t.label })),
  ]

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total" value={counts.all} />
        <Stat label="Unread" value={unread} />
        <Stat label="Alerts" value={counts.alert ?? 0} />
        <Stat label="Payments" value={counts.payment ?? 0} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField aria-label="Search notifications" placeholder="Search notifications" value={query} onChange={(v) => { setQuery(v); setPage(1) }} className="sm:w-72" />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="small" leadingIcon={RiSettings3Line} onClick={() => setPrefsOpen(true)}>
            Preferences
          </Button>
          <Button
            size="small"
            leadingIcon={RiCheckDoubleLine}
            disabled={unread === 0}
            onClick={() => {
              markAllRead()
              toast("All notifications marked as read", { status: "success" })
            }}
          >
            Mark all read
          </Button>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <Tabs selectedKey={filter} onSelectionChange={(k) => { setFilter(String(k)); setPage(1) }} className="min-w-max">
          <TabList aria-label="Filter notifications">
            {tabs.map((t) => (
              <Tab key={t.id} id={t.id} count={counts[t.id] ?? 0}>
                {t.label}
              </Tab>
            ))}
          </TabList>
        </Tabs>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-3xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyBlock
          title={items.length === 0 ? "You are all caught up" : "No notifications match"}
          description={items.length === 0 ? "New alerts will show up here." : "Try another filter or clear the search."}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3" aria-label="Notifications">
            {pageItems.map((item) => (
              <NotificationItem key={item.id} item={item} onToggleRead={(i) => setRead(i, !i.read)} onDelete={onDelete} />
            ))}
          </ul>
          {totalPages > 1 && <Pagination page={current} totalPages={totalPages} onChange={setPage} className="sm:ms-auto" />}
        </>
      )}

      <PreferencesModal isOpen={prefsOpen} onOpenChange={setPrefsOpen} />
    </div>
  )
}

function PreferencesModal({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  const prefs = useSettings((s) => s.notificationPrefs)
  const derived = useSettings((s) => s.preferences.showDerivedAlerts)
  const setPref = useSettings((s) => s.setNotificationPref)
  const setPreference = useSettings((s) => s.setPreference)
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader title="Notification preferences" description="Choose which notifications you get, and where." />
          <ModalBody>
            <div className="flex flex-col gap-4">
              <Switch isSelected={derived} onChange={(v) => setPreference("showDerivedAlerts", v)}>
                Generate alerts from my data
              </Switch>
              <div className="grid grid-cols-[minmax(0,1fr)_64px_64px] items-center gap-y-3 text-body-regular">
                <span />
                <span className="text-center text-caption-1-semibold text-text-secondary">In app</span>
                <span className="text-center text-caption-1-semibold text-text-secondary">Email</span>
                {NOTIFICATION_TYPES.map((t) => (
                  <div key={t.value} className="contents">
                    <div className="min-w-0 pe-2">
                      <p className="text-body-medium text-text-primary">{t.label}</p>
                      <p className="text-caption-1-medium text-text-tertiary">{t.description}</p>
                    </div>
                    <span className="flex justify-center">
                      <Switch size="sm" aria-label={`${t.label} in app`} isSelected={prefs[t.value].inApp} onChange={(v) => setPref(t.value, "inApp", v)} />
                    </span>
                    <span className="flex justify-center">
                      <Switch size="sm" aria-label={`${t.label} by email`} isSelected={prefs[t.value].email} onChange={(v) => setPref(t.value, "email", v)} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button onClick={close}>Done</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
