"use client"

import { useMemo, useState } from "react"
import { RiDownloadLine, RiPriceTag3Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { FormDialog, FNumber, FInput, Card, EmptyBlock, Pager, ResponsiveList, SelectBox, Tag, Toolbar, usePaged } from "@/features/commercial/ui"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useProperties } from "@/lib/store"
import { useCan } from "@/lib/store/session"
import type { PropertyUnit } from "@/types/properties"
import { setUnitPrice } from "@/features/commercial/actions"
import { downloadCsv, fmtMoney, unitColor, unitLabel } from "@/features/commercial/lib"
import { useSiteOptions } from "./unit-form"

const schema = z.object({ price: z.number().min(1, "Enter a price"), note: z.string() })
type Values = z.infer<typeof schema>

export function PriceList() {
  const units = useProperties((s) => s.items)
  const allow = useCan()
  const siteOptions = useSiteOptions()
  const [search, setSearch] = useState("")
  const [site, setSite] = useState("all")
  const [target, setTarget] = useState<PropertyUnit | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { price: 0, note: "" } })

  const rows = useMemo(
    () =>
      units
        .filter((u) => (site === "all" ? true : u.siteName === site))
        .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => a.siteName.localeCompare(b.siteName) || a.floor - b.floor),
    [units, search, site],
  )
  const { slice, page, pages, setPage } = usePaged(rows, 10)
  const psf = (u: PropertyUnit) => (u.size ? Math.round(u.price / u.size) : 0)

  const openPrice = (u: PropertyUnit) => { setTarget(u); form.reset({ price: u.price, note: "" }) }
  const save = form.handleSubmit((v) => {
    if (target) {
      setUnitPrice(target, v.price, v.note)
      toast.success("Price updated and logged")
    }
    setTarget(null)
  })

  return (
    <Card className="flex flex-col gap-4">
      <Toolbar
        search={search} onSearch={setSearch} placeholder="Search price list"
        actions={
          <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={() =>
            downloadCsv("price-list.csv", [["Unit", "Site", "Size", "Price", "PSF", "Status"], ...rows.map((u) => [u.name, u.siteName, u.size, u.price, psf(u), unitLabel(u.status)])])
          }>Export</Button>
        }
      >
        <SelectBox label="Site" value={site} onChange={setSite} options={[{ value: "all", label: "All sites" }, ...siteOptions]} />
      </Toolbar>
      {rows.length === 0 ? (
        <EmptyBlock icon={RiPriceTag3Line} title="No units in the price list" />
      ) : (
        <>
          <ResponsiveList
            label="Price list"
            rows={slice}
            columns={[
              { key: "u", header: "Unit", cell: (u) => u.name },
              { key: "size", header: "Size", cell: (u) => `${u.size} sqft` },
              { key: "price", header: "Price", cell: (u) => fmtMoney(u.price) },
              { key: "psf", header: "PSF", cell: (u) => fmtMoney(psf(u)) },
              { key: "status", header: "Status", cell: (u) => <Tag color={unitColor(u.status)}>{unitLabel(u.status)}</Tag> },
              { key: "a", header: "", cell: (u) => allow("properties", "edit") && <Button size="small" variant="secondary" onClick={() => openPrice(u)}>Set price</Button> },
            ]}
            card={(u) => (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-body-medium text-text-primary">{u.name}</p>
                  <p className="text-body-regular text-text-secondary">{fmtMoney(u.price)} · {fmtMoney(psf(u))} psf</p>
                </div>
                {allow("properties", "edit") && <Button size="small" variant="secondary" onClick={() => openPrice(u)}>Set price</Button>}
              </div>
            )}
          />
          <Pager page={page} pages={pages} onChange={setPage} />
        </>
      )}
      <FormDialog isOpen={!!target} onOpenChange={(o) => !o && setTarget(null)} title={`Set price: ${target?.name ?? ""}`} description="Changes are recorded in the price history." onSubmit={save} size="sm">
        <FNumber control={form.control} name="price" label="New price (SGD)" step={1000} />
        <FInput control={form.control} name="note" label="Reason (optional)" />
      </FormDialog>
    </Card>
  )
}
