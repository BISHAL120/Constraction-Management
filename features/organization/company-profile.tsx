"use client"

import { useState } from "react"
import { RiEditLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Avatar } from "@/components/base/avatar/avatar"
import { Button } from "@/components/base/buttons/button"
import { notifySaved } from "@/lib/crud"
import { logAudit } from "@/lib/store/audit"
import { useSettings } from "@/lib/store/settings"
import { useCan } from "@/lib/store/session"
import { FormDialog } from "./kit/form-dialog"
import { FormInput, FormNumber } from "./kit/form-fields"
import { Panel } from "./kit/page-kit"

const schema = z.object({
  name: z.string().min(2, "Company name is required"),
  address: z.string().min(2, "Address is required"),
  phone: z.string().min(5, "Enter a phone number"),
  email: z.email("Enter a valid email"),
  website: z.string(),
  uen: z.string().min(1, "Registration number is required"),
  establishedYear: z.number().min(1800, "Enter a valid year").max(2100, "Enter a valid year"),
  employeeCount: z.number().min(0),
})
type Values = z.infer<typeof schema>

export function CompanyProfile() {
  const company = useSettings((s) => s.company)
  const logoText = useSettings((s) => s.branding.logoText)
  const set = useSettings((s) => s.set)
  const canEdit = useCan()("organization", "edit")
  const [open, setOpen] = useState(false)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: company })

  const rows: [string, string][] = [
    ["Registration no.", company.uen],
    ["Email", company.email],
    ["Phone", company.phone],
    ["Website", company.website],
    ["Established", String(company.establishedYear)],
    ["Employees", String(company.employeeCount)],
    ["Address", company.address],
  ]

  return (
    <Panel
      title="Company profile"
      description="Shown on documents, invoices and reports."
      actions={
        canEdit && (
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiEditLine}
            onClick={() => {
              form.reset(company)
              setOpen(true)
            }}
          >
            Edit profile
          </Button>
        )
      }
    >
      <div className="flex items-center gap-3">
        <Avatar size="lg" color="blue" initials={logoText.slice(0, 2)} aria-hidden />
        <div className="min-w-0">
          <p className="truncate text-title-3-semibold text-text-primary">{company.name}</p>
          <p className="truncate text-body-regular text-text-secondary">{company.website}</p>
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-caption-1-medium text-text-tertiary">{k}</dt>
            <dd className="break-words text-body-regular text-text-primary">{v}</dd>
          </div>
        ))}
      </dl>

      <FormDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="Edit company profile"
        form={form}
        onValid={(v) => {
          set({ company: { ...company, ...v } })
          logAudit("update", "Company", "Updated company profile")
          notifySaved("Company profile")
        }}
      >
        <FormInput control={form.control} name="name" label="Company name" />
        <FormInput control={form.control} name="address" label="Address" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput control={form.control} name="email" label="Email" type="email" />
          <FormInput control={form.control} name="phone" label="Phone" type="tel" />
          <FormInput control={form.control} name="website" label="Website" />
          <FormInput control={form.control} name="uen" label="Registration no." />
          <FormNumber control={form.control} name="establishedYear" label="Established" formatOptions={{ useGrouping: false }} />
          <FormNumber control={form.control} name="employeeCount" label="Employees" minValue={0} />
        </div>
      </FormDialog>
    </Panel>
  )
}
