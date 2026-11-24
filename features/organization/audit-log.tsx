"use client"

import { useMemo, useState } from "react"
import { RiDownload2Line } from "@remixicon/react"
import { Chip, type ChipColor } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { SearchField } from "@/components/base/search-field/search-field"
import { useFormatDate } from "@/lib/format"
import { useAuditLog } from "@/lib/store/audit"
import type { AuditEntry } from "@/types/organization-ext"
import { downloadCsv } from "@/features/reports/export"
import { FilterSelect } from "./kit/form-fields"
import { ListTable, type ListColumn } from "./kit/list-table"
import { Panel, Toolbar } from "./kit/page-kit"
import { useInitialLoading } from "./kit/use-loading"

const actionColor: Record<string, ChipColor> = {
  create: "lime",
  update: "blue",
  delete: "rose",
  approve: "cyan",
  export: "purple",
}

export function AuditLog() {
  const items = useAuditLog((s) => s.items)
  const fmtDate = useFormatDate()
  const loading = useInitialLoading()
  const [query, setQuery] = useState("")
  const [action, setAction] = useState("all")
  const [entity, setEntity] = useState("all")

  const entities = useMemo(() => Array.from(new Set(items.map((i) => i.entity))).sort(), [items])
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter(
      (i) =>
        (action === "all" || i.action === action) &&
        (entity === "all" || i.entity === entity) &&
        (!q || [i.actor, i.detail, i.entity].some((x) => x.toLowerCase().includes(q))),
    )
  }, [items, query, action, entity])

  const columns = useMemo<ListColumn<AuditEntry>[]>(
    () => [
      { id: "at", header: "When", sortValue: (r) => r.at, render: (r) => fmtDate(r.at, { time: true }), className: "whitespace-nowrap" },
      {
        id: "actor",
        header: "Who",
        sortValue: (r) => r.actor,
        render: (r) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body-medium text-text-primary">{r.actor}</span>
            <span className="text-caption-1-medium text-text-tertiary">{r.role}</span>
          </div>
        ),
      },
      {
        id: "action",
        header: "Action",
        sortValue: (r) => r.action,
        render: (r) => (
          <Chip variant="caption" color={actionColor[r.action] ?? "neutral"}>
            <span className="capitalize">{r.action}</span>
          </Chip>
        ),
      },
      { id: "entity", header: "Entity", sortValue: (r) => r.entity, render: (r) => r.entity },
      { id: "detail", header: "Detail", render: (r) => <span className="text-text-secondary">{r.detail}</span> },
    ],
    [fmtDate],
  )

  return (
    <Panel
      title="Audit log"
      description="Who did what and when. New actions in the app are recorded here."
      actions={
        <Button
          variant="secondary"
          size="small"
          leadingIcon={RiDownload2Line}
          disabled={rows.length === 0}
          onClick={() =>
            downloadCsv(
              "audit-log",
              ["When", "Who", "Role", "Action", "Entity", "Detail"],
              rows.map((r) => [r.at, r.actor, r.role, r.action, r.entity, r.detail]),
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      <Toolbar>
        <SearchField aria-label="Search audit log" placeholder="Search who or what" value={query} onChange={setQuery} className="sm:w-72" />
        <FilterSelect
          label="Filter by action"
          value={action}
          onChange={setAction}
          options={[
            { value: "all", label: "All actions" },
            ...["create", "update", "delete", "approve", "export"].map((a) => ({ value: a, label: a[0].toUpperCase() + a.slice(1) })),
          ]}
        />
        <FilterSelect
          label="Filter by entity"
          value={entity}
          onChange={setEntity}
          options={[{ value: "all", label: "All entities" }, ...entities.map((e) => ({ value: e, label: e }))]}
        />
      </Toolbar>
      <ListTable
        label="Audit log"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={10}
        isLoading={loading}
        defaultSort={{ id: "at", dir: "desc" }}
        emptyTitle="No matching activity"
        emptyDescription="Try clearing the filters."
      />
    </Panel>
  )
}
