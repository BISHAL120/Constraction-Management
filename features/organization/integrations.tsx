"use client"

import { useState } from "react"
import { RiLinksLine, RiPlugLine } from "@remixicon/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Chip } from "@/components/base/badges/chip"
import { Button } from "@/components/base/buttons/button"
import { AlertDialog } from "@/components/base/modal/modal"
import { toast } from "@/components/base/toast/toast"
import { useFormatDate } from "@/lib/format"
import { useIntegrations } from "@/lib/store/admin"
import { logAudit } from "@/lib/store/audit"
import { useCan } from "@/lib/store/session"
import type { Integration } from "@/types/organization-ext"
import { FormDialog } from "./kit/form-dialog"
import { FormInput } from "./kit/form-fields"
import { Panel } from "./kit/page-kit"

const schema = z.object({ account: z.string().min(2, "Enter the account to connect") })
type Values = z.infer<typeof schema>

export function Integrations() {
  const { items, update } = useIntegrations()
  const canEdit = useCan()("organization", "edit")
  const fmtDate = useFormatDate()
  const [connecting, setConnecting] = useState<Integration | null>(null)
  const [disconnecting, setDisconnecting] = useState<Integration | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { account: "" } })
  const categories = Array.from(new Set(items.map((i) => i.category)))

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {categories.map((cat) => (
        <Panel key={cat} title={cat}>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items
              .filter((i) => i.category === cat)
              .map((i) => (
                <li
                  key={i.id}
                  className="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-2lg bg-background-secondary-default text-foreground-icon-secondary">
                        <RiPlugLine className="size-5" aria-hidden />
                      </span>
                      <span className="truncate text-body-medium text-text-primary">{i.name}</span>
                    </div>
                    <Chip variant="caption" color={i.connected ? "lime" : "neutral"}>
                      {i.connected ? "Connected" : "Not connected"}
                    </Chip>
                  </div>
                  <p className="text-body-regular text-text-secondary">{i.description}</p>
                  {i.connected && (
                    <p className="flex items-center gap-1.5 text-caption-1-medium text-text-tertiary">
                      <RiLinksLine className="size-4 shrink-0" aria-hidden />
                      <span className="min-w-0 truncate">
                        {i.account}
                        {i.connectedAt ? ` since ${fmtDate(i.connectedAt)}` : ""}
                      </span>
                    </p>
                  )}
                  <div className="mt-auto">
                    {i.connected ? (
                      <Button variant="secondary" size="small" disabled={!canEdit} onClick={() => setDisconnecting(i)}>
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        disabled={!canEdit}
                        onClick={() => {
                          form.reset({ account: "" })
                          setConnecting(i)
                        }}
                      >
                        Connect
                      </Button>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </Panel>
      ))}
      <FormDialog
        isOpen={!!connecting}
        onOpenChange={(o) => !o && setConnecting(null)}
        title={`Connect ${connecting?.name ?? ""}`}
        description="This is a demo connection. No data leaves your browser."
        submitLabel="Connect"
        form={form}
        onValid={(v) => {
          if (!connecting) return
          update(connecting.id, { connected: true, account: v.account, connectedAt: new Date().toISOString() })
          logAudit("update", "Integration", `Connected ${connecting.name}`)
          toast(`${connecting.name} connected`, { status: "success" })
        }}
      >
        <FormInput control={form.control} name="account" label="Account or workspace" placeholder="you@company.com" />
      </FormDialog>
      <AlertDialog
        isOpen={!!disconnecting}
        onOpenChange={(o) => !o && setDisconnecting(null)}
        title={`Disconnect ${disconnecting?.name ?? ""}?`}
        description="Syncing will stop. You can reconnect at any time."
        confirmLabel="Disconnect"
        onConfirm={() => {
          if (!disconnecting) return
          update(disconnecting.id, { connected: false, account: undefined, connectedAt: undefined })
          logAudit("update", "Integration", `Disconnected ${disconnecting.name}`)
          toast(`${disconnecting.name} disconnected`, { status: "success" })
        }}
      />
    </div>
  )
}
