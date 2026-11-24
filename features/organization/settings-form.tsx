"use client"

import { useState, type ReactNode } from "react"
import { RiRestartLine } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { Input } from "@/components/base/input/input"
import { NumberField } from "@/components/base/number-field/number-field"
import { AlertDialog } from "@/components/base/modal/modal"
import { Switch } from "@/components/base/switch/switch"
import { toast } from "@/components/base/toast/toast"
import {
  CURRENCIES,
  DATE_FORMATS,
  MONTH_NAMES,
  NOTIFICATION_TYPES,
  TIMEZONES,
} from "@/constants/organization-ext"
import { useFormat } from "@/lib/format"
import { resetAllStores } from "@/lib/store"
import { logAudit } from "@/lib/store/audit"
import { permissionsStore } from "@/lib/store/permissions"
import { useCan } from "@/lib/store/session"
import { useSettings, type SettingsState } from "@/lib/store/settings"
import type { CurrencyCode, DateFormatKey, UnitSystem } from "@/types/organization-ext"
import { cx } from "@/utils/cx"
import { FilterSelect } from "./kit/form-fields"
import { Panel } from "./kit/page-kit"

function Row({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-separator-border pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-body-medium text-text-primary">{label}</p>
        {description && <p className="text-body-regular text-text-secondary">{description}</p>}
      </div>
      <div className="shrink-0 sm:w-64">{children}</div>
    </div>
  )
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const PREFS: { key: keyof SettingsState["preferences"]; label: string; description: string }[] = [
  { key: "emailNotifications", label: "Email notifications", description: "Email me about task assignments and approvals." },
  { key: "smsAlerts", label: "SMS alerts", description: "Text me about urgent items and overdue payments." },
  { key: "weeklyReports", label: "Weekly reports", description: "Send the weekly summary every Monday." },
  { key: "showDerivedAlerts", label: "Generated alerts", description: "Create notifications from overdue tasks, low stock, payments and expiries." },
  { key: "compactTables", label: "Compact tables", description: "Use denser rows in lists." },
  { key: "autoSaveDrafts", label: "Auto-save drafts", description: "Keep unsent forms while you navigate." },
  { key: "confirmBeforeDelete", label: "Confirm before deleting", description: "Ask before removing records." },
]

export function SettingsForm() {
  const s = useSettings()
  const { money, date, area } = useFormat()
  const canEdit = useCan()("organization", "edit")
  const [confirmReset, setConfirmReset] = useState(false)

  const save = (patch: Partial<Omit<SettingsState, "set" | "reset">>, what: string) => {
    s.set(patch)
    logAudit("update", "Settings", `Changed ${what}`)
    toast(`${what} updated`, { status: "success" })
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Panel title="Regional" description="Currency, units, time and language used across every module.">
        <div className="flex flex-col gap-3">
          <Row label="Base currency" description="Amounts are shown converted into this currency.">
            <FilterSelect
              label="Base currency"
              className="w-full"
              value={s.baseCurrency}
              onChange={(v) => canEdit && save({ baseCurrency: v as CurrencyCode }, "Base currency")}
              options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} - ${c.name}` }))}
            />
          </Row>
          <Row label="Units" description="Metric (m², kg) or imperial (sq ft, lb).">
            <FilterSelect
              label="Units"
              className="w-full"
              value={s.units}
              onChange={(v) => canEdit && save({ units: v as UnitSystem }, "Units")}
              options={[
                { value: "metric", label: "Metric" },
                { value: "imperial", label: "Imperial" },
              ]}
            />
          </Row>
          <Row label="Timezone">
            <FilterSelect
              label="Timezone"
              className="w-full"
              value={s.timezone}
              onChange={(v) => canEdit && save({ timezone: v }, "Timezone")}
              options={TIMEZONES.map((t) => ({ value: t, label: t }))}
            />
          </Row>
          <Row label="Date format">
            <FilterSelect
              label="Date format"
              className="w-full"
              value={s.dateFormat}
              onChange={(v) => canEdit && save({ dateFormat: v as DateFormatKey }, "Date format")}
              options={DATE_FORMATS.map((d) => ({ value: d.value, label: d.example }))}
            />
          </Row>
          <Row label="Language" description="More languages are coming.">
            <FilterSelect label="Language" className="w-full" value="en" onChange={() => {}} options={[{ value: "en", label: "English" }]} />
          </Row>
          <Row label="Fiscal year starts">
            <FilterSelect
              label="Fiscal year start"
              className="w-full"
              value={String(s.fiscalYearStart)}
              onChange={(v) => canEdit && save({ fiscalYearStart: Number(v) }, "Fiscal year")}
              options={MONTH_NAMES.map((m, i) => ({ value: String(i + 1), label: m }))}
            />
          </Row>
        </div>
        <div className="rounded-2xl bg-background-secondary-default p-3 text-body-regular text-text-secondary">
          Preview: {money(1250000)} · {date("2025-03-31")} · {date("2025-03-31T14:30:00", { time: true })} · {area(1050)}
        </div>
      </Panel>

      <Panel title="Tax" description="Applied to invoices, bills and rent.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Tax name" value={s.taxName} isDisabled={!canEdit} onChange={(v) => s.set({ taxName: v })} />
          <NumberField
            label="Rate (%)"
            value={s.taxRate}
            minValue={0}
            maxValue={100}
            isDisabled={!canEdit}
            onChange={(v) => !Number.isNaN(v) && s.set({ taxRate: v })}
          />
        </div>
      </Panel>

      <Panel title="Exchange rates" description="Mock rates against 1 SGD. Edit to see conversions change everywhere.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {CURRENCIES.filter((c) => c.code !== "SGD").map((c) => (
            <NumberField
              key={c.code}
              label={c.code}
              value={s.fxRates[c.code]}
              minValue={0.0001}
              isDisabled={!canEdit}
              formatOptions={{ maximumFractionDigits: 4 }}
              onChange={(v) => !Number.isNaN(v) && v > 0 && s.setFxRate(c.code, v)}
            />
          ))}
        </div>
      </Panel>

      <Panel title="Working calendar">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Working days">
          {DAYS.map((d, i) => {
            const on = s.workingDays.includes(i)
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                disabled={!canEdit}
                onClick={() =>
                  s.set({ workingDays: on ? s.workingDays.filter((x) => x !== i) : [...s.workingDays, i].sort() })
                }
                className={cx(
                  "h-10 min-w-12 cursor-pointer rounded-2lg border px-3 text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-60",
                  on
                    ? "border-border-button-active bg-background-secondary-default text-text-primary"
                    : "border-border-button-default text-text-secondary",
                )}
              >
                {d}
              </button>
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
          <Input label="Start" type="time" value={s.workStart} isDisabled={!canEdit} onChange={(v) => s.set({ workStart: v })} />
          <Input label="End" type="time" value={s.workEnd} isDisabled={!canEdit} onChange={(v) => s.set({ workEnd: v })} />
        </div>
      </Panel>

      <Panel title="Numbering" description="Use {0000} where the running number goes.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Projects" value={s.numbering.project} isDisabled={!canEdit} onChange={(v) => s.set({ numbering: { ...s.numbering, project: v } })} />
          <Input label="Invoices" value={s.numbering.invoice} isDisabled={!canEdit} onChange={(v) => s.set({ numbering: { ...s.numbering, invoice: v } })} />
          <Input label="Purchase orders" value={s.numbering.purchaseOrder} isDisabled={!canEdit} onChange={(v) => s.set({ numbering: { ...s.numbering, purchaseOrder: v } })} />
        </div>
      </Panel>

      <Panel title="Preferences" description="Saved on this device.">
        <div className="flex flex-col gap-3">
          {PREFS.map((p) => (
            <Row key={p.key} label={p.label} description={p.description}>
              <Switch
                aria-label={p.label}
                isSelected={s.preferences[p.key]}
                onChange={(v) => s.setPreference(p.key, v)}
              />
            </Row>
          ))}
        </div>
      </Panel>

      <Panel title="Notification channels" description="Choose where each kind of notification appears.">
        <div className="flex flex-col gap-3">
          {NOTIFICATION_TYPES.map((t) => (
            <Row key={t.value} label={t.label} description={t.description}>
              <div className="flex items-center gap-6">
                <Switch
                  size="sm"
                  aria-label={`${t.label} in app`}
                  isSelected={s.notificationPrefs[t.value].inApp}
                  onChange={(v) => s.setNotificationPref(t.value, "inApp", v)}
                >
                  In app
                </Switch>
                <Switch
                  size="sm"
                  aria-label={`${t.label} by email`}
                  isSelected={s.notificationPrefs[t.value].email}
                  onChange={(v) => s.setNotificationPref(t.value, "email", v)}
                >
                  Email
                </Switch>
              </div>
            </Row>
          ))}
        </div>
      </Panel>

      <Panel title="Demo data" description="Reset every module to its original sample data. Settings are cleared too.">
        <div>
          <Button variant="danger" size="small" leadingIcon={RiRestartLine} onClick={() => setConfirmReset(true)}>
            Reset demo data
          </Button>
        </div>
      </Panel>
      <AlertDialog
        isOpen={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset all demo data?"
        description="Everything you added or changed in this browser will be lost."
        confirmLabel="Reset"
        onConfirm={() => {
          resetAllStores()
          s.reset()
          permissionsStore.getState().setOverrides(null)
          toast("Demo data reset", { status: "success" })
        }}
      />
    </div>
  )
}
