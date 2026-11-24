"use client"

import { useMemo, useState } from "react"
import { RiBuilding2Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { CHIP_COLORS } from "@/components/base/badges/chip"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { useProperties } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import { UnitStatus } from "@/types"
import type { PropertyUnit } from "@/types/properties"
import { setUnitStatus, unitSuffix } from "@/features/commercial/actions"
import { UNIT_STATUSES, fmtMoney, unitColor, unitLabel } from "@/features/commercial/lib"
import { Card, EmptyBlock, KeyValue, LinkButton, SelectBox, Tag } from "@/features/commercial/ui"
import { cx } from "@/utils/cx"

/** Building grid: floors as rows, units as cells coloured by status. Click a cell for details. */
export function StackingPlan() {
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const sites = useMemo(() => Array.from(new Set(units.map((u) => u.siteName))).sort(), [units])
  const [site, setSite] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const current = site || sites[0] || ""

  const { floors, cols } = useMemo(() => {
    const inSite = units.filter((u) => u.siteName === current)
    const byFloor = new Map<number, PropertyUnit[]>()
    inSite.forEach((u) => byFloor.set(u.floor, [...(byFloor.get(u.floor) ?? []), u]))
    const floors = Array.from(byFloor.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([floor, list]) => ({ floor, list: list.sort((a, b) => unitSuffix(a.name).localeCompare(unitSuffix(b.name), undefined, { numeric: true })) }))
    return { floors, cols: Math.max(1, ...floors.map((f) => f.list.length)) }
  }, [units, current])

  const selected = units.find((u) => u.id === selectedId) ?? null
  const counts = UNIT_STATUSES.map((s) => ({ s, n: units.filter((u) => u.siteName === current && u.status === s).length }))

  if (sites.length === 0) return <EmptyBlock icon={RiBuilding2Line} title="No units yet" description="Add units or bulk-create a building to see its stacking plan." />

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SelectBox label="Building" value={current} onChange={setSite} options={sites.map((s) => ({ value: s, label: s }))} className="sm:w-72" />
        <div className="flex flex-wrap gap-2">
          {counts.map(({ s, n }) => (
            <span key={s} className={cx("inline-flex items-center gap-1 rounded-md px-2 py-1 text-caption-1-medium", CHIP_COLORS[unitColor(s)])}>
              {unitLabel(s)} {n}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="flex min-w-fit flex-col gap-2">
          {floors.map(({ floor, list }) => (
            <div key={floor} className="flex items-center gap-2">
              <span className="w-10 shrink-0 text-end text-caption-1-medium text-text-secondary">L{floor}</span>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(72px, 1fr))` }}>
                {list.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedId(u.id)}
                    aria-label={`${u.name}, ${unitLabel(u.status)}`}
                    className={cx(
                      "flex min-h-12 min-w-[72px] flex-col items-center justify-center rounded-xl px-2 py-1 text-caption-1-medium outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      CHIP_COLORS[unitColor(u.status)],
                    )}
                  >
                    <span>{unitSuffix(u.name)}</span>
                    <span className="text-caption-1-medium opacity-80">{u.bedrooms}BR</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={!!selected} onOpenChange={(o) => !o && setSelectedId(null)} size="sm">
        {({ close }) =>
          selected ? (
            <>
              <ModalHeader title={selected.name} description={selected.siteName} />
              <ModalBody>
                <div className="divide-y divide-border-button-default">
                  <KeyValue label="Status"><Tag color={unitColor(selected.status)}>{unitLabel(selected.status)}</Tag></KeyValue>
                  <KeyValue label="Price">{fmtMoney(selected.price)}</KeyValue>
                  <KeyValue label="Layout">{selected.bedrooms} bed · {selected.bathrooms} bath · {selected.size} sqft</KeyValue>
                  {selected.buyerName && <KeyValue label="Buyer">{selected.buyerName}</KeyValue>}
                  {selected.tenantName && <KeyValue label="Tenant">{selected.tenantName}</KeyValue>}
                </div>
                {allow("properties", "edit") && (
                  <div className="mt-4">
                    <SelectBox
                      label="Change status"
                      value={selected.status}
                      onChange={(v) => {
                        setUnitStatus(selected.id, v as UnitStatus)
                        toast.success(`Status set to ${unitLabel(v as UnitStatus)}`)
                      }}
                      options={UNIT_STATUSES.map((s) => ({ value: s, label: unitLabel(s) }))}
                    />
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button variant="secondary" onClick={close}>Close</Button>
                <LinkButton href={`/properties/${selected.id}`} variant="primary">Open unit</LinkButton>
              </ModalFooter>
            </>
          ) : (
            <></>
          )
        }
      </Modal>
    </Card>
  )
}
