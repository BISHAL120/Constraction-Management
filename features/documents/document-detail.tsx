"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { RiArrowLeftLine, RiDownload2Line, RiFileTextLine, RiImageLine, RiUploadCloud2Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { toast } from "@/components/base/toast/toast"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { removeWithUndo } from "@/lib/crud"
import { useDocumentVersions, useDocumentsX } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import { downloadText, fmtDate, todayISO } from "@/features/ops-kit/format"
import { FInput, FTextarea, FormDialog, useFormDialog } from "@/features/ops-kit/fields"
import { useActor } from "@/features/ops-kit/hooks"
import { Card, CardRow, Empty, ListSkeleton, Page, ResponsiveTable, Tag, useReady } from "@/features/ops-kit/ui"
import { UploadPicker } from "./upload-fields"
import { approvalTone, docExpiry, extOf, folderOf, typeTone } from "./utils"
import { useDocumentFolders } from "@/lib/store"

const versionSchema = z.object({ fileName: z.string().min(1, "Upload a file first"), size: z.string().optional(), note: z.string().min(3, "Say what changed") })
const noteSchema = z.object({ note: z.string().optional() })
const tagSchema = z.object({ tag: z.string().min(1, "Enter a tag") })

export function DocumentDetail({ documentId }: { documentId: string }) {
  const ready = useReady()
  const router = useRouter()
  const can = useCan()
  const actor = useActor()
  const docs = useDocumentsX()
  const versions = useDocumentVersions()
  const folders = useDocumentFolders((s) => s.items)
  const doc = docs.items.find((d) => d.id === documentId)
  const [deleting, setDeleting] = useState(false)
  const [verdict, setVerdict] = useState<"approved" | "rejected" | null>(null)
  const ver = useFormDialog(versionSchema, { fileName: "", size: "", note: "" })
  const note = useFormDialog(noteSchema, { note: "" })
  const tag = useFormDialog(tagSchema, { tag: "" })

  if (!ready) return <Page title="Document"><ListSkeleton /></Page>
  if (!doc) return (
    <Page title="Document not found">
      <Empty title="This document does not exist" description="It may have been deleted." icon={RiFileTextLine} />
      <Link href="/documents"><Button variant="secondary" leadingIcon={RiArrowLeftLine}>Back to documents</Button></Link>
    </Page>
  )

  const history = versions.items.filter((v) => v.documentId === doc.id).sort((a, b) => b.version - a.version)
  const current = history[0]
  const exp = docExpiry(doc)
  const approval = doc.approval ?? "none"
  const folderName = folders.find((f) => f.id === folderOf(doc))?.name ?? "Unfiled"

  function download() {
    downloadText(current?.fileName ?? `${doc!.name}.txt`, `Placeholder for ${doc!.name}\nVersion ${current?.version ?? 1}\nThis demo does not store file contents.`)
    toast.info("Download started", { description: "Demo file placeholder." })
  }
  function addVersion(v: z.infer<typeof versionSchema>) {
    const next = (current?.version ?? 0) + 1
    history.forEach((h) => versions.update(h.id, { status: "superseded" }))
    versions.add({ documentId: doc!.id, version: next, fileName: v.fileName, size: v.size || doc!.size, uploadedBy: actor, uploadedDate: todayISO(), note: v.note, status: "current" })
    docs.update(doc!.id, { size: v.size || doc!.size, uploadedDate: todayISO(), uploadedBy: actor, approval: approval === "none" ? "none" : "pending" })
    toast.success(`Version ${next} uploaded`, { description: "Earlier versions are now superseded." })
  }
  function decide(n: { note?: string }) {
    if (!verdict) return
    docs.update(doc!.id, { approval: verdict, approvalNote: `${actor}: ${n.note || verdict}` })
    toast.success(`Document ${verdict}`)
  }

  return (
    <Page
      title={doc.name}
      description={`${doc.siteName}${doc.projectName ? ` · ${doc.projectName}` : ""} · ${folderName}`}
      actions={
        <>
          <Link href="/documents"><Button variant="secondary" leadingIcon={RiArrowLeftLine}>All documents</Button></Link>
          <Button variant="secondary" leadingIcon={RiDownload2Line} onClick={download}>Download</Button>
          {can("documents", "edit") ? <Button leadingIcon={RiUploadCloud2Line} onClick={() => ver.openNew()}>New version</Button> : null}
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <Card title="Preview" actions={<Tag tone={typeTone[doc.type]}>{doc.type}</Tag>}>
          {doc.type === "photo" ? (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl bg-background-tertiary-default text-text-tertiary" role="img" aria-label="Image preview placeholder">
              <RiImageLine className="size-12" aria-hidden /><span className="text-body-regular">Image preview ({current?.fileName ?? "photo.jpg"})</span>
            </div>
          ) : (
            <div className="mx-auto flex aspect-[1/1.3] w-full max-w-md flex-col gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-6" role="img" aria-label="Document preview placeholder">
              <div className="flex items-center gap-2 text-text-secondary"><RiFileTextLine className="size-6" aria-hidden /><span className="text-body-medium">{extOf(doc).toUpperCase()} preview</span></div>
              {[90, 100, 75, 95, 60, 100, 85, 40].map((w, i) => <div key={i} className="h-2 rounded-full bg-chart-track" style={{ width: `${w}%` }} />)}
              <p className="mt-auto text-caption-1-medium text-text-tertiary">Page 1 of 1 (placeholder)</p>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card title="Details" actions={exp ? <Tag tone={exp.tone}>{exp.label}</Tag> : null}>
            <CardRow label="Category">{doc.category}</CardRow>
            <CardRow label="Size">{doc.size}</CardRow>
            <CardRow label="Uploaded">{fmtDate(doc.uploadedDate)}</CardRow>
            <CardRow label="Uploaded by">{doc.uploadedBy}</CardRow>
            <CardRow label="Expiry">{fmtDate(doc.expiryDate)}</CardRow>
            {doc.vendorName ? <CardRow label="Vendor">{doc.vendorName}</CardRow> : null}
            <p className="mt-3 text-body-regular text-text-secondary">{doc.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {(doc.tags ?? []).map((t) => (
                <button key={t} type="button" disabled={!can("documents", "edit")} onClick={() => docs.update(doc.id, { tags: (doc.tags ?? []).filter((x) => x !== t) })} aria-label={`Remove tag ${t}`} className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"><Tag>#{t} {can("documents", "edit") ? "×" : ""}</Tag></button>
              ))}
              {can("documents", "edit") ? <Button size="xs" variant="secondary" onClick={() => tag.openNew()}>Add tag</Button> : null}
            </div>
          </Card>
          <Card title="Approval and sign-off" actions={<Tag tone={approvalTone[approval]}>{approval}</Tag>}>
            {doc.approvalNote ? <p className="mb-3 text-body-regular text-text-secondary">{doc.approvalNote}</p> : <p className="mb-3 text-body-regular text-text-tertiary">No sign-off requested yet.</p>}
            <div className="flex flex-wrap gap-2">
              {(approval === "none" || approval === "rejected") && can("documents", "edit") ? <Button size="small" onClick={() => { docs.update(doc.id, { approval: "pending", approvalNote: `Requested by ${actor} on ${fmtDate(todayISO())}` }); toast.success("Sent for approval") }}>Request approval</Button> : null}
              {approval === "pending" && can("documents", "approve") ? <><Button size="small" onClick={() => { setVerdict("approved"); note.openNew() }}>Approve</Button><Button size="small" variant="secondary" onClick={() => { setVerdict("rejected"); note.openNew() }}>Reject</Button></> : null}
              {approval === "approved" && can("documents", "approve") ? <Button size="small" onClick={() => { docs.update(doc.id, { approval: "signed", approvalNote: `E-signed by ${actor} on ${fmtDate(todayISO())}` }); toast.success("Document signed") }}>E-sign (mock)</Button> : null}
            </div>
          </Card>
        </div>
      </div>

      <Card title="Version history">
        <ResponsiveTable
          label="Versions"
          rows={history}
          rowKey={(v) => v.id}
          columns={[
            { key: "v", header: "Version", cell: (v) => <span className="text-body-medium">v{v.version}</span> },
            { key: "f", header: "File", cell: (v) => v.fileName },
            { key: "n", header: "Note", cell: (v) => v.note ?? "-" },
            { key: "u", header: "Uploaded", cell: (v) => `${fmtDate(v.uploadedDate)} by ${v.uploadedBy}` },
            { key: "s", header: "Status", cell: (v) => <Tag tone={v.status === "current" ? "success" : "neutral"}>{v.status}</Tag> },
            { key: "a", header: "", cell: () => <Button size="xs" variant="ghost" leadingIcon={RiDownload2Line} onClick={download}>Download</Button> },
          ]}
          card={(v) => (<div><div className="flex items-center justify-between"><span className="text-body-medium">v{v.version}</span><Tag tone={v.status === "current" ? "success" : "neutral"}>{v.status}</Tag></div><CardRow label="File">{v.fileName}</CardRow><CardRow label="Uploaded">{fmtDate(v.uploadedDate)}</CardRow><CardRow label="By">{v.uploadedBy}</CardRow></div>)}
        />
      </Card>
      {can("documents", "delete") ? <div><Button variant="danger" onClick={() => setDeleting(true)}>Delete document</Button></div> : null}

      <FormDialog isOpen={ver.isOpen} onOpenChange={ver.setOpen} title="Upload new version" description={`Becomes v${(current?.version ?? 0) + 1}; the current version is marked superseded.`} form={ver.form} onValid={addVersion} submitLabel="Upload version">
        <UploadPicker error={ver.form.formState.errors.fileName?.message} onFile={(f) => { ver.form.setValue("fileName", f.name, { shouldValidate: true }); ver.form.setValue("size", f.size) }} />
        <FInput form={ver.form} name="note" label="What changed?" wide />
      </FormDialog>
      <FormDialog isOpen={note.isOpen} onOpenChange={note.setOpen} size="sm" title={verdict === "approved" ? "Approve document" : "Reject document"} form={note.form} onValid={decide} submitLabel={verdict === "approved" ? "Approve" : "Reject"}>
        <FTextarea form={note.form} name="note" label="Comment (optional)" />
      </FormDialog>
      <FormDialog isOpen={tag.isOpen} onOpenChange={tag.setOpen} size="sm" title="Add tag" form={tag.form} onValid={(v) => docs.update(doc.id, { tags: Array.from(new Set([...(doc.tags ?? []), v.tag.trim().toLowerCase()])) })}>
        <FInput form={tag.form} name="tag" label="Tag" wide />
      </FormDialog>
      <ConfirmDelete isOpen={deleting} onOpenChange={setDeleting} subject={doc.name} onConfirm={() => { removeWithUndo(useDocumentsX, doc.id, "Document"); router.push("/documents") }} />
    </Page>
  )
}
