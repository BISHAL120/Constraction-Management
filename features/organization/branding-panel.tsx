"use client"

import { Avatar } from "@/components/base/avatar/avatar"
import { Input } from "@/components/base/input/input"
import { toast } from "@/components/base/toast/toast"
import { ACCENTS } from "@/constants/organization-ext"
import { logAudit } from "@/lib/store/audit"
import { useSettings } from "@/lib/store/settings"
import { useCan } from "@/lib/store/session"
import { cx } from "@/utils/cx"
import { Panel } from "./kit/page-kit"

export function BrandingPanel() {
  const branding = useSettings((s) => s.branding)
  const set = useSettings((s) => s.set)
  const canEdit = useCan()("organization", "edit")
  const patch = (p: Partial<typeof branding>) => set({ branding: { ...branding, ...p } })

  return (
    <Panel title="Branding" description="Logo, accent colour and document headers. Changes apply right away.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Input
            label="Logo text"
            hint="Two letters shown in place of a logo."
            value={branding.logoText}
            maxLength={2}
            isDisabled={!canEdit}
            onChange={(v) => patch({ logoText: v.toUpperCase() })}
          />
          <fieldset className="flex flex-col gap-2">
            <legend className="text-body-medium text-text-primary">Accent colour</legend>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  disabled={!canEdit}
                  aria-label={a.label}
                  aria-pressed={branding.accent === a.value}
                  onClick={() => {
                    patch({ accent: a.value })
                    logAudit("update", "Branding", `Accent set to ${a.label}`)
                    toast(`Accent set to ${a.label}`, { status: "success" })
                  }}
                  className={cx(
                    "flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-2lg border px-3 text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-50",
                    branding.accent === a.value
                      ? "border-border-button-active bg-background-secondary-default text-text-primary"
                      : "border-border-button-default text-text-secondary hover:bg-background-secondary-default",
                  )}
                >
                  <span
                    aria-hidden
                    className="me-2 size-4 rounded-full"
                    style={{ backgroundColor: `var(--color-${a.value}-500)` }}
                  />
                  {a.label}
                </button>
              ))}
            </div>
          </fieldset>
          <Input
            label="Document header"
            value={branding.documentHeader}
            isDisabled={!canEdit}
            onChange={(v) => patch({ documentHeader: v })}
          />
          <Input
            label="Document footer"
            value={branding.documentFooter}
            isDisabled={!canEdit}
            onChange={(v) => patch({ documentFooter: v })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-body-medium text-text-primary">Document preview</p>
          <div className="flex flex-1 flex-col justify-between gap-8 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
            <div className="flex items-center gap-3 border-b border-separator-border pb-3">
              <Avatar size="lg" color="blue" initials={branding.logoText} aria-hidden />
              <span className="min-w-0 truncate text-title-3-semibold text-text-primary">{branding.documentHeader}</span>
            </div>
            <div className="flex flex-col gap-2" aria-hidden>
              <div className="h-2 w-3/4 rounded-full bg-background-tertiary-default" />
              <div className="h-2 w-full rounded-full bg-background-tertiary-default" />
              <div className="h-2 w-2/3 rounded-full bg-background-tertiary-default" />
              <div className="mt-2 h-8 w-28 rounded-2lg bg-accent-600" />
            </div>
            <p className="border-t border-separator-border pt-3 text-caption-1-medium text-text-tertiary">
              {branding.documentFooter}
            </p>
          </div>
        </div>
      </div>
    </Panel>
  )
}
