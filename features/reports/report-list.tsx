"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { RiArrowRightLine, RiCalendarScheduleLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { SearchField } from "@/components/base/search-field/search-field"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import { Tab, TabList, Tabs } from "@/components/base/tabs/tabs"
import { FilterSelect } from "@/features/organization/kit/form-fields"
import { EmptyBlock } from "@/features/organization/kit/list-table"
import { useInitialLoading } from "@/features/organization/kit/use-loading"
import { useSavedReports, useScheduledReports } from "@/lib/store/admin"
import { useCan } from "@/lib/store/session"
import { REPORT_CATALOGUE } from "./catalogue"
import { SavedReportsPanel, ScheduledReportsPanel, ScheduleModal } from "./saved-scheduled"

export function ReportList() {
  const loading = useInitialLoading()
  const saved = useSavedReports((s) => s.items.length)
  const scheduled = useScheduledReports((s) => s.items.length)
  const allow = useCan()
  const [tab, setTab] = useState("catalogue")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("all")
  const [scheduling, setScheduling] = useState(false)

  const reports = useMemo(() => {
    const q = query.trim().toLowerCase()
    return REPORT_CATALOGUE.filter(
      (r) =>
        (category === "all" || r.category === category) &&
        (!q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)),
    )
  }, [query, category])

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))} className="min-w-max">
          <TabList aria-label="Report sections">
            <Tab id="catalogue" count={REPORT_CATALOGUE.length}>Catalogue</Tab>
            <Tab id="saved" count={saved}>Saved</Tab>
            <Tab id="scheduled" count={scheduled}>Scheduled</Tab>
          </TabList>
        </Tabs>
      </div>

      {tab === "catalogue" && (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchField aria-label="Search reports" placeholder="Search reports" value={query} onChange={setQuery} className="sm:w-72" />
            <FilterSelect
              label="Category"
              value={category}
              onChange={setCategory}
              options={[
                { value: "all", label: "All categories" },
                ...["Projects", "Finance", "Commercial", "Operations"].map((c) => ({ value: c, label: c })),
              ]}
            />
            {allow("reports", "create") && (
              <Button variant="secondary" size="small" leadingIcon={RiCalendarScheduleLine} className="sm:ms-auto" onClick={() => setScheduling(true)}>
                Schedule a report
              </Button>
            )}
          </div>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-3xl" />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <EmptyBlock title="No reports match" description="Try a different search or category." />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {reports.map((r) => {
                const Icon = r.icon
                return (
                  <li key={r.slug}>
                    <Link
                      href={`/reports/${r.slug}`}
                      className="group flex h-full flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 outline-none transition-colors hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring md:p-5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex size-10 items-center justify-center rounded-2lg bg-background-secondary-default text-foreground-icon-secondary">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span className="text-caption-1-medium text-text-tertiary">{r.category}</span>
                      </div>
                      <div className="flex flex-1 flex-col gap-1">
                        <h3 className="text-title-3-semibold text-text-primary">{r.name}</h3>
                        <p className="text-body-regular text-text-secondary">{r.description}</p>
                      </div>
                      <span className="flex items-center gap-1 text-body-medium text-accent-600">
                        Open report <RiArrowRightLine className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
      {tab === "saved" && <SavedReportsPanel />}
      {tab === "scheduled" && <ScheduledReportsPanel />}
      <ScheduleModal isOpen={scheduling} onOpenChange={setScheduling} />
    </div>
  )
}
