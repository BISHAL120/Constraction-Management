"use client"

import { useState } from "react"
import Link from "next/link"
import { z } from "zod"
import { RiArrowLeftLine, RiBuilding2Line, RiForbidLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Checkbox } from "@/components/base/checkbox/checkbox"
import { toast } from "@/components/base/toast/toast"
import { useVendorContracts, useVendorPayments, useVendors } from "@/lib/store"
import { useVendorProfiles } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import { fmtDate, fmtMoney } from "@/features/ops-kit/format"
import { FDate, FInput, FNumber, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { Card, CardRow, Empty, ListSkeleton, Page, ProgressBarLite, Stars, Tag, useReady } from "@/features/ops-kit/ui"
import { PREQUAL_LABELS, avgRating, defaultProfile, expiryInfo, prequalScore } from "./utils"
import { PaymentStatus } from "@/types"

const rateSchema = z.object({ quality: z.number().min(0).max(5), price: z.number().min(0).max(5), delivery: z.number().min(0).max(5), safety: z.number().min(0).max(5) })
const compSchema = z.object({ licenceNo: z.string().optional(), licenceExpiry: z.string().optional(), insuranceExpiry: z.string().optional() })
const blSchema = z.object({ reason: z.string().min(3, "Give a reason") })

export function VendorDetail({ vendorId }: { vendorId: string }) {
  const ready = useReady()
  const can = useCan()
  const vendors = useVendors()
  const contracts = useVendorContracts((s) => s.items)
  const payments = useVendorPayments((s) => s.items)
  const profiles = useVendorProfiles()
  const vendor = vendors.items.find((v) => v.id === vendorId)
  const profile = profiles.items.find((p) => p.id === vendorId) ?? defaultProfile(vendorId, vendor?.rating)
  const [, setTick] = useState(0)
  const rate = useFormDialog(rateSchema, { quality: 3, price: 3, delivery: 3, safety: 3 })
  const comp = useFormDialog(compSchema, { licenceNo: "", licenceExpiry: "", insuranceExpiry: "" })
  const bl = useFormDialog(blSchema, { reason: "" })

  if (!ready) return <Page title="Vendor"><ListSkeleton /></Page>
  if (!vendor) {
    return (
      <Page title="Vendor not found"><Empty title="This vendor does not exist" description="It may have been deleted." icon={RiBuilding2Line} action={undefined} /><Link href="/vendors"><Button variant="secondary" leadingIcon={RiArrowLeftLine}>Back to vendors</Button></Link></Page>
    )
  }

  const patch = (p: Partial<typeof profile>) => {
    if (profiles.items.some((x) => x.id === vendorId)) profiles.update(vendorId, p)
    else profiles.add({ ...profile, ...p, id: vendorId })
    setTick((t) => t + 1)
  }
  const rating = avgRating(profile)
  const myContracts = contracts.filter((c) => c.vendorName === vendor.name)
  const myPayments = payments.filter((p) => p.vendorName === vendor.name)
  const lic = expiryInfo(profile.licenceExpiry)
  const ins = expiryInfo(profile.insuranceExpiry)
  const score = prequalScore(profile)

  return (
    <Page
      title={vendor.name}
      description={`${vendor.tradeType} · ${vendor.contactPerson} · ${vendor.phone} · ${vendor.email}`}
      actions={
        <>
          <Link href="/vendors"><Button variant="secondary" leadingIcon={RiArrowLeftLine}>All vendors</Button></Link>
          {can("vendors", "edit") ? (
            profile.blacklisted ? <Button variant="secondary" onClick={() => { patch({ blacklisted: false, blacklistReason: undefined }); toast.success("Removed from blacklist") }}>Remove from blacklist</Button>
              : <Button variant="danger" leadingIcon={RiForbidLine} onClick={() => bl.openNew()}>Blacklist</Button>
          ) : null}
        </>
      }
    >
      {profile.blacklisted ? <div className="rounded-2xl border border-border-error-default bg-background-secondary-default p-4 text-body-regular text-text-error-primary">Blacklisted: {profile.blacklistReason}. This vendor is excluded from new tenders and orders.</div> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Performance rating" actions={can("vendors", "edit") ? <Button size="small" variant="secondary" onClick={() => rate.openNew({ quality: profile.quality, price: profile.price, delivery: profile.delivery, safety: profile.safety })}>Rate</Button> : null}>
          <div className="mb-3 text-title-2-medium"><Stars value={rating} /></div>
          {(["quality", "price", "delivery", "safety"] as const).map((k) => (
            <div key={k} className="mb-3 last:mb-0"><div className="mb-1 flex justify-between text-body-regular capitalize"><span>{k}</span><span>{profile[k].toFixed(1)}</span></div><ProgressBarLite value={(profile[k] / 5) * 100} /></div>
          ))}
        </Card>
        <Card title="Prequalification" actions={<Tag tone={score === 5 ? "success" : "warning"}>{score}/5</Tag>}>
          <ul className="flex flex-col gap-3">
            {(Object.keys(PREQUAL_LABELS) as (keyof typeof PREQUAL_LABELS)[]).map((k) => (
              <li key={k}><Checkbox isSelected={profile.prequal[k]} isDisabled={!can("vendors", "edit")} onChange={(v) => patch({ prequal: { ...profile.prequal, [k]: v } })}>{PREQUAL_LABELS[k]}</Checkbox></li>
            ))}
          </ul>
        </Card>
        <Card title="Licence and insurance" actions={can("vendors", "edit") ? <Button size="small" variant="secondary" onClick={() => comp.openNew({ licenceNo: profile.licenceNo ?? "", licenceExpiry: profile.licenceExpiry ?? "", insuranceExpiry: profile.insuranceExpiry ?? "" })}>Update</Button> : null}>
          <CardRow label="Licence no.">{profile.licenceNo || "-"}</CardRow>
          <CardRow label="Licence expiry">{fmtDate(profile.licenceExpiry)} <Tag tone={lic.tone}>{lic.label}</Tag></CardRow>
          <CardRow label="Insurance expiry">{fmtDate(profile.insuranceExpiry)} <Tag tone={ins.tone}>{ins.label}</Tag></CardRow>
          <CardRow label="Projects completed">{vendor.projectsCompleted}</CardRow>
          <CardRow label="Total contracts">{vendor.totalContracts}</CardRow>
        </Card>
      </div>
      <Card title="Contracts">
        {myContracts.length === 0 ? <Empty title="No contracts with this vendor" /> : (
          <ul className="flex flex-col divide-y divide-separator-border">
            {myContracts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"><div><div className="text-body-medium text-text-primary">{c.projectName}</div><div className="text-caption-1-medium text-text-tertiary">{c.id} · {c.siteName} · {fmtDate(c.startDate)} - {fmtDate(c.endDate)}</div></div><div className="flex items-center gap-2"><span className="text-body-medium">{fmtMoney(c.value)}</span><Tag tone={c.status === "active" ? "success" : "neutral"}>{c.status}</Tag></div></li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Payments">
        {myPayments.length === 0 ? <Empty title="No payments yet" /> : (
          <ul className="flex flex-col divide-y divide-separator-border">
            {myPayments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"><div><div className="text-body-medium text-text-primary">{p.invoiceNo}</div><div className="text-caption-1-medium text-text-tertiary">Due {fmtDate(p.dueDate)}{p.paidDate ? ` · paid ${fmtDate(p.paidDate)}` : ""}</div></div><div className="flex items-center gap-2"><span className="text-body-medium">{fmtMoney(p.amount)}</span><Tag tone={p.status === PaymentStatus.Paid ? "success" : p.status === PaymentStatus.Overdue ? "danger" : "warning"}>{p.status}</Tag></div></li>
            ))}
          </ul>
        )}
      </Card>

      <FormDialog isOpen={rate.isOpen} onOpenChange={rate.setOpen} size="sm" title="Rate vendor" description="Scores out of 5." form={rate.form} onValid={(v) => { patch(v); vendors.update(vendorId, { rating: avgRating({ ...profile, ...v }) }); toast.success("Rating saved") }}>
        <FNumber form={rate.form} name="quality" label="Quality" max={5} step={0.5} />
        <FNumber form={rate.form} name="price" label="Price" max={5} step={0.5} />
        <FNumber form={rate.form} name="delivery" label="Delivery" max={5} step={0.5} />
        <FNumber form={rate.form} name="safety" label="Safety" max={5} step={0.5} />
      </FormDialog>
      <FormDialog isOpen={comp.isOpen} onOpenChange={comp.setOpen} size="sm" title="Licence and insurance" form={comp.form} onValid={(v) => { patch({ licenceNo: v.licenceNo, licenceExpiry: v.licenceExpiry || undefined, insuranceExpiry: v.insuranceExpiry || undefined }); toast.success("Compliance details saved") }}>
        <FInput form={comp.form} name="licenceNo" label="Licence number" wide />
        <FDate form={comp.form} name="licenceExpiry" label="Licence expiry" wide />
        <FDate form={comp.form} name="insuranceExpiry" label="Insurance expiry" wide />
      </FormDialog>
      <FormDialog isOpen={bl.isOpen} onOpenChange={bl.setOpen} size="sm" title="Blacklist vendor" form={bl.form} onValid={(v) => { patch({ blacklisted: true, blacklistReason: v.reason }); vendors.update(vendorId, { status: "inactive" }); toast.success("Vendor blacklisted") }} submitLabel="Blacklist">
        <FInput form={bl.form} name="reason" label="Reason" wide />
      </FormDialog>
    </Page>
  )
}
