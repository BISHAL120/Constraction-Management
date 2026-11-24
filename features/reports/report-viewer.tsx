"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { parseDate } from "@internationalized/date"
import {
  RiArrowLeftLine,
  RiBookmarkLine,
  RiCalendarScheduleLine,
  RiDownload2Line,
  RiPrinterLine,
} from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { DateRangePicker, type DateRangeValue } from "@/components/base/date-picker/date-range-picker"
import { SearchField } from "@/components/base/search-field/search-field"
import { toast } from "@/components/base/toast/toast"
import { FilterSelect } from "@/features/organization/kit/form-fields"
import { EmptyBlock, ListTable, type ListColumn } from "@/features/organization/kit/list-table"
import { Panel, Stat } from "@/features/organization/kit/page-kit"
import { useInitialLoading } from "@/features/organization/kit/use-loading"
import { useFormat } from "@/lib/format"
import { useSavedReports } from "@/lib/store/admin"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import { useSettings } from "@/lib/store/settings"
import type { ReportFilters } from "@/types/organization-ext"
import type { Row, ReportColumn } from "./builders"
import { findReport } from "./catalogue"
import { downloadCsv, printDocument } from "./export"
import { ReportChart } from "./report-chart"
import { SaveReportModal, ScheduleModal } from "./saved-scheduled"
import { useReportData, useReportSources } from "./use-report"

const NO_FILTERS: ReportFilters = {}

export function ReportViewer({ slug }: { slug: string }) {
  const meta = findReport(slug)
  const params = useSearchParams()
  const savedId = params.get("saved")
  const saved = useSavedReports((s) => s.items.find((i) => i.id === savedId))
  const allow = useCan()
  const { money, date } = useFormat()
  const base = useSettings((s) => s.baseCurrency)
  const branding = useSettings((s) => s.branding)
  const loading = useInitialLoading(450)
  const sources = useReportSources()

  const [override, setOverride] = useState<ReportFilters | null>(null)
  const filters = override ?? saved?.filters ?? NO_FILTERS
  const update = (patch: Partial<ReportFilters>) => setOverride({ ...filters, ...patch })
  const [query, setQuery] = useState("")
  const [saving, setSaving] = useState(false)
  const [scheduling, setScheduling] = useState(false)

  const result = useReportData(slug, filters)

  const fmtMoney = (n: number, compact = false) => money(n, { from: base, noConvert: true, compact })
  const fmtCell = (kind: ReportColumn["kind"], v: string | number | undefined) => {
    if (v === undefined || v === "") return "-"
    switch (kind) {
      case "money":
        return fmtMoney(Number(v))
      case "percent":
        return `${v}%`
      case "number":
        return typeof v === "number" ? v.toLocaleString("en") : v
      case "date":
        return date(String(v))
      default:
        return String(v)
    }
  }

  const siteOptions = useMemo(
    () => [{ value: "all", label: "All sites" }, ...sources.sites.map((s) => ({ value: s.name, label: s.name }))],
    [sources.sites],
  )
  const projectOptions = useMemo(
    () => [
      { value: "all", label: "All projects" },
      ...sources.projects
        .filter((p) => !filters.site || p.siteName === filters.site)
        .map((p) => ({ value: p.name, label: p.name })),
    ],
    [sources.projects, filters.site],
  )

  const columns = useMemo<ListColumn<Row>[]>(
    () =>
      (result?.columns ?? []).map((c, i) => ({
        id: c.key,
        header: c.label,
        align: c.kind && c.kind !== "text" && c.kind !== "date" ? "end" : "start",
        sortValue: (r: Row) => (typeof r[c.key] === "number" ? (r[c.key] as number) : String(r[c.key] ?? "")),
        render: (r: Row) =>
          i === 0 ? <span className="text-body-medium text-text-primary">{fmtCell(c.kind, r[c.key])}</span> : fmtCell(c.kind, r[c.key]),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [result, base, money, date],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q || !result) return result?.rows ?? []
    return result.rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)))
  }, [result, query])

  if (!meta || !result) {
    return (
      <div className="flex flex-col gap-4">
        <Link href="/reports" className="flex items-center gap-1 text-body-medium text-accent-600 hover:underline">
          <RiArrowLeftLine className="size-4" aria-hidden /> All reports
        </Link>
        <EmptyBlock title="Report not found" description="This report does not exist. Pick one from the catalogue." />
      </div>
    )
  }

  const range: DateRangeValue | null =
    filters.from && filters.to ? { start: parseDate(filters.from), end: parseDate(filters.to) } : null
  const has = (f: "date" | "site" | "project") => meta.filters.includes(f)
  const hasFilters = Boolean(filters.from || filters.to || filters.site || filters.project)
  const subtitle = [
    filters.from || filters.to ? `${filters.from ?? "start"} to ${filters.to ?? "today"}` : "All dates",
    filters.site ?? "All sites",
    filters.project ?? "All projects",
    base,
  ].join(" · ")

  const exportCsv = () => {
    downloadCsv(
      slug,
      result.columns.map((c) => c.label),
      rows.map((r) => result.columns.map((c) => r[c.key] ?? "")),
    )
    logAudit("export", "Report", `Exported ${meta.name} as CSV`)
    toast("CSV downloaded", { status: "success" })
  }

  const print = () => {
    const ok = printDocument({
      title: meta.name,
      header: branding.documentHeader,
      footer: branding.documentFooter,
      subtitle,
      kpis: result.kpis.map((k) => ({ label: k.label, value: fmtCell(k.kind, k.value) })),
      headers: result.columns.map((c) => c.label),
      rows: rows.map((r) => result.columns.map((c) => fmtCell(c.kind, r[c.key]))),
      numericCols: result.columns.map((c) => !!c.kind && c.kind !== "text" && c.kind !== "date"),
    })
    if (ok) logAudit("export", "Report", `Printed ${meta.name}`)
    else toast("Allow pop-ups to open the print view", { status: "error" })
  }

  const formatChart = (v: number, isMoney: boolean, isPercent: boolean) =>
    isMoney ? fmtMoney(v) : isPercent ? `${v}%` : v.toLocaleString("en")

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/reports" className="flex w-fit items-center gap-1 text-body-medium text-accent-600 hover:underline">
          <RiArrowLeftLine className="size-4 rtl:rotate-180" aria-hidden /> All reports
        </Link>
        <div className="flex flex-wrap gap-2">
          {allow("reports", "create") && (
            <>
              <Button variant="secondary" size="small" leadingIcon={RiBookmarkLine} onClick={() => setSaving(true)}>
                Save
              </Button>
              <Button variant="secondary" size="small" leadingIcon={RiCalendarScheduleLine} onClick={() => setScheduling(true)}>
                Schedule
              </Button>
            </>
          )}
          <Button variant="secondary" size="small" leadingIcon={RiDownload2Line} disabled={rows.length === 0} onClick={exportCsv}>
            CSV
          </Button>
          <Button size="small" leadingIcon={RiPrinterLine} onClick={print}>
            Print / PDF
          </Button>
        </div>
      </div>

      <Panel title={meta.name} description={meta.description}>
        <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
          <DateRangePicker
            aria-label="Date range"
            className="w-full lg:w-auto"
            isDisabled={!has("date")}
            value={range}
            placeholder="Any date"
            onChange={(v) => update({ from: v?.start.toString(), to: v?.end.toString() })}
          />
          <FilterSelect
            label="Site"
            className="w-full lg:w-52"
            isDisabled={!has("site")}
            value={filters.site ?? "all"}
            onChange={(v) => update({ site: v === "all" ? undefined : v, project: undefined })}
            options={siteOptions}
          />
          <FilterSelect
            label="Project"
            className="w-full lg:w-52"
            isDisabled={!has("project")}
            value={filters.project ?? "all"}
            onChange={(v) => update({ project: v === "all" ? undefined : v })}
            options={projectOptions}
          />
          {hasFilters && (
            <Button variant="ghost" size="small" onClick={() => setOverride({})}>
              Clear filters
            </Button>
          )}
        </div>
        <p className="text-caption-1-medium text-text-tertiary">
          {subtitle}. Filters that do not apply to this report are disabled.
        </p>
        {result.note && <p className="rounded-2xl bg-background-secondary-default p-3 text-body-regular text-text-secondary">{result.note}</p>}
      </Panel>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {result.kpis.map((k) => (
          <Stat key={k.label} label={k.label} value={loading ? "..." : fmtCell(k.kind, k.value)} />
        ))}
      </div>

      <Panel title="Overview">
        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-background-secondary-default" aria-busy="true" />
        ) : result.chart.data.length === 0 ? (
          <EmptyBlock title="No data for these filters" description="Widen the date range or clear the filters." />
        ) : (
          <ReportChart spec={result.chart} format={formatChart} label={`${meta.name} chart`} />
        )}
      </Panel>

      <Panel title="Details">
        <SearchField aria-label="Search report rows" placeholder="Search rows" value={query} onChange={setQuery} className="sm:w-72" />
        <ListTable
          label={`${meta.name} details`}
          rows={rows}
          columns={columns}
          rowKey={(r) => JSON.stringify(r)}
          isLoading={loading}
          pageSize={10}
          emptyTitle="No rows to show"
          emptyDescription="Nothing matches the current filters."
        />
      </Panel>

      <SaveReportModal isOpen={saving} onOpenChange={setSaving} reportType={slug} filters={filters} />
      <ScheduleModal isOpen={scheduling} onOpenChange={setScheduling} defaultType={slug} />
    </div>
  )
}
