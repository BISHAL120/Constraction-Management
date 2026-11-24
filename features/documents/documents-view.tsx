"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { z } from "zod"
import { RiAlarmWarningLine, RiFileTextLine, RiFolder3Line, RiFolderAddLine, RiTimeLine, RiUploadCloud2Line } from "@remixicon/react"
import { Button } from "@/components/base/buttons/button"
import { ConfirmDelete } from "@/components/crud/confirm-delete"
import { notifyCreated, notifySaved, removeWithUndo } from "@/lib/crud"
import { useDocumentFolders, useProjects, useVendors } from "@/lib/store"
import { useDocumentVersions, useDocumentsX } from "@/lib/store/ops"
import { useCan } from "@/lib/store/session"
import type { DocumentFolder } from "@/types/documents"
import type { DocumentX } from "@/types/ops-ext"
import { fmtDate, includesText, todayISO } from "@/features/ops-kit/format"
import { FDate, FInput, FSelect, FTextarea, FormDialog, PlainSelect, useFormDialog } from "@/features/ops-kit/fields"
import { opt, useActor, useSiteOptions } from "@/features/ops-kit/hooks"
import { useList } from "@/features/ops-kit/use-list"
import { CardRow, Empty, FilterSelect, Kpi, KpiGrid, KpiSkeleton, ListSkeleton, Page, Pager, ResponsiveTable, RowMenu, SortSelect, Tag, Toolbar, useReady } from "@/features/ops-kit/ui"
import { cx } from "@/utils/cx"
import { UploadPicker } from "./upload-fields"
import { DOC_TYPES, approvalTone, descendantIds, docExpiry, folderOf, typeTone } from "./utils"

const docSchema = z.object({
  name: z.string().min(3, "Name is required"),
  type: z.string().min(1, "Choose a type"),
  category: z.string().min(2, "Category is required"),
  folderId: z.string().optional(),
  siteName: z.string().min(1, "Choose a site"),
  projectName: z.string().optional(),
  vendorName: z.string().optional(),
  tags: z.string().optional(),
  expiryDate: z.string().optional(),
  description: z.string().optional(),
  fileName: z.string().min(1, "Upload a file first"),
  size: z.string().optional(),
})
type DocForm = z.infer<typeof docSchema>
const emptyDoc: DocForm = { name: "", type: "", category: "General", folderId: "", siteName: "", projectName: "", vendorName: "", tags: "", expiryDate: "", description: "", fileName: "", size: "" }
const folderSchema = z.object({ name: z.string().min(2, "Name is required"), parentId: z.string().optional() })

export function DocumentsView() {
  const ready = useReady()
  const router = useRouter()
  const can = useCan()
  const actor = useActor()
  const docs = useDocumentsX()
  const folders = useDocumentFolders()
  const versions = useDocumentVersions()
  const projects = useProjects((s) => s.items)
  const vendors = useVendors((s) => s.items)
  const sites = useSiteOptions()
  const [folder, setFolder] = useState<string>("all")
  const [deleting, setDeleting] = useState<DocumentX | null>(null)
  const [deleteFolder, setDeleteFolder] = useState<DocumentFolder | null>(null)
  const dlg = useFormDialog(docSchema, emptyDoc)
  const fdlg = useFormDialog(folderSchema, { name: "", parentId: "" })
  const siteWatch = dlg.form.watch("siteName")

  const folderIds = useMemo(() => (folder === "all" ? null : folder === "none" ? [] : descendantIds(folders.items, folder)), [folder, folders.items])
  const scoped = useMemo(() => docs.items.filter((d) => {
    if (folder === "all") return true
    const f = folderOf(d)
    const exists = !!f && folders.items.some((x) => x.id === f)
    return folder === "none" ? !exists : exists && !!folderIds?.includes(f)
  }), [docs.items, folder, folderIds, folders.items])

  const list = useList<DocumentX>({
    items: scoped,
    search: (d, q) => includesText([d.name, d.category, d.siteName, d.projectName, d.uploadedBy, ...(d.tags ?? [])], q),
    filters: { type: (d, v) => d.type === v, site: (d, v) => d.siteName === v, approval: (d, v) => (d.approval ?? "none") === v, expiry: (d, v) => { const e = docExpiry(d); return v === "attention" ? !!e && e.tone !== "success" : !!e } },
    sorters: { date: (a, b) => b.uploadedDate.localeCompare(a.uploadedDate), name: (a, b) => a.name.localeCompare(b.name), expiry: (a, b) => (a.expiryDate ?? "9999").localeCompare(b.expiryDate ?? "9999") },
    defaultSort: "date",
  })

  const stats = useMemo(() => ({
    total: docs.items.length,
    pending: docs.items.filter((d) => d.approval === "pending").length,
    expiring: docs.items.filter((d) => { const e = docExpiry(d); return e && e.tone !== "success" }).length,
    versions: versions.items.length,
  }), [docs.items, versions.items])

  const countIn = (id: string) => { const ids = descendantIds(folders.items, id); return docs.items.filter((d) => { const f = folderOf(d); return f && ids.includes(f) }).length }
  const folderOpts = useMemo(() => folders.items.map((f) => ({ value: f.id, label: f.name })), [folders.items])
  const projectOpts = useMemo(() => projects.filter((p) => !siteWatch || p.siteName === siteWatch).map((p) => ({ value: p.name, label: p.name })), [projects, siteWatch])

  function save(v: DocForm) {
    const tags = (v.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean)
    const base = { name: v.name, type: v.type as DocumentX["type"], category: v.category, folderId: v.folderId || undefined, siteName: v.siteName, projectName: v.projectName || undefined, vendorName: v.vendorName || undefined, tags, expiryDate: v.expiryDate || undefined, description: v.description ?? "" }
    if (dlg.editId) { docs.update(dlg.editId, base); notifySaved("Document"); return }
    const created = docs.add({ ...base, size: v.size || "1.0 MB", uploadedDate: todayISO(), uploadedBy: actor, approval: "none" })
    versions.add({ documentId: created.id, version: 1, fileName: v.fileName, size: v.size || "1.0 MB", uploadedBy: actor, uploadedDate: todayISO(), note: "Initial upload", status: "current" })
    notifyCreated("Document")
  }

  function removeFolder(f: DocumentFolder) {
    const ids = descendantIds(folders.items, f.id)
    docs.items.filter((d) => { const x = d.folderId; return x && ids.includes(x) }).forEach((d) => docs.update(d.id, { folderId: undefined }))
    ids.slice(1).forEach((id) => folders.remove(id))
    removeWithUndo(useDocumentFolders, f.id, "Folder")
    if (ids.includes(folder)) setFolder("all")
  }

  const Tree = ({ parent, depth }: { parent?: string; depth: number }) => (
    <ul className="flex flex-col gap-0.5">
      {folders.items.filter((f) => f.parentId === parent).map((f) => (
        <li key={f.id}>
          <div className={cx("group flex items-center gap-1 rounded-xl pe-1", folder === f.id ? "bg-background-secondary-default" : "hover:bg-background-secondary-hover")}>
            <button type="button" onClick={() => setFolder(f.id)} style={{ paddingInlineStart: 8 + depth * 14 }} className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-xl py-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
              <RiFolder3Line className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">{f.name}</span>
              <span className="text-caption-1-medium text-text-tertiary">{countIn(f.id)}</span>
            </button>
            {can("documents", "edit") ? <RowMenu label={`Folder ${f.name}`} actions={[
              { label: "Add subfolder", onClick: () => fdlg.openNew({ parentId: f.id }) },
              { label: "Rename", onClick: () => fdlg.openEdit({ name: f.name, parentId: f.parentId ?? "" }, f.id) },
              { label: "Delete", danger: true, onClick: () => setDeleteFolder(f), hidden: !can("documents", "delete") },
            ]} /> : null}
          </div>
          <Tree parent={f.id} depth={depth + 1} />
        </li>
      ))}
    </ul>
  )

  const Menu = ({ d }: { d: DocumentX }) => (
    <RowMenu label={`Actions for ${d.name}`} actions={[
      { label: "Open", onClick: () => { router.push(`/documents/${d.id}`) } },
      { label: "Edit details", onClick: () => dlg.openEdit({ name: d.name, type: d.type, category: d.category, folderId: d.folderId ?? "", siteName: d.siteName, projectName: d.projectName ?? "", vendorName: d.vendorName ?? "", tags: (d.tags ?? []).join(", "), expiryDate: d.expiryDate ?? "", description: d.description, fileName: "existing" }, d.id), hidden: !can("documents", "edit") },
      { label: "Delete", danger: true, onClick: () => setDeleting(d), hidden: !can("documents", "delete") },
    ]} />
  )

  const DocTags = ({ d }: { d: DocumentX }) => {
    const e = docExpiry(d)
    return <div className="flex flex-wrap gap-1"><Tag tone={typeTone[d.type]}>{d.type}</Tag>{d.approval && d.approval !== "none" ? <Tag tone={approvalTone[d.approval]}>{d.approval}</Tag> : null}{e && e.tone !== "success" ? <Tag tone={e.tone}>{e.label}</Tag> : null}{(d.tags ?? []).map((t) => <Tag key={t}>#{t}</Tag>)}</div>
  }

  return (
    <Page title="Documents" description="Drawings, permits, contracts and reports with versions, approvals and expiry tracking." actions={can("documents", "create") ? <><Button variant="secondary" leadingIcon={RiFolderAddLine} onClick={() => fdlg.openNew()}>New folder</Button><Button leadingIcon={RiUploadCloud2Line} onClick={() => dlg.openNew()}>Upload</Button></> : null}>
      {!ready ? <KpiSkeleton /> : (
        <KpiGrid>
          <Kpi label="Documents" value={stats.total} icon={RiFileTextLine} />
          <Kpi label="Awaiting sign-off" value={stats.pending} icon={RiTimeLine} tone={stats.pending ? "warning" : "default"} />
          <Kpi label="Expiring or expired" value={stats.expiring} icon={RiAlarmWarningLine} tone={stats.expiring ? "danger" : "default"} />
          <Kpi label="File versions" value={stats.versions} icon={RiFolder3Line} />
        </KpiGrid>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="min-w-0">
          <div className="lg:hidden"><PlainSelect label="Folder" value={folder} onChange={setFolder} options={[{ value: "all", label: "All documents" }, { value: "none", label: "Unfiled" }, ...folderOpts]} /></div>
          <nav aria-label="Folders" className="hidden rounded-3xl border border-border-button-default bg-background-primary-default p-2 lg:block">
            <button type="button" onClick={() => setFolder("all")} className={cx("mb-0.5 flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-start text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring", folder === "all" ? "bg-background-secondary-default" : "hover:bg-background-secondary-hover")}><RiFolder3Line className="size-4 text-foreground-icon-secondary" aria-hidden />All documents<span className="ms-auto text-caption-1-medium text-text-tertiary">{docs.items.length}</span></button>
            <Tree depth={0} />
            <button type="button" onClick={() => setFolder("none")} className={cx("mt-0.5 flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-start text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring", folder === "none" ? "bg-background-secondary-default" : "hover:bg-background-secondary-hover")}><RiFolder3Line className="size-4 text-foreground-icon-secondary" aria-hidden />Unfiled</button>
          </nav>
        </aside>
        <div className="flex min-w-0 flex-col gap-4">
          <Toolbar q={list.q} onQ={list.setQ} placeholder="Search name, tag, site">
            <FilterSelect label="Type" value={list.filterValues.type ?? "all"} onChange={(v) => list.setFilter("type", v)} options={opt(DOC_TYPES)} />
            <FilterSelect label="Site" value={list.filterValues.site ?? "all"} onChange={(v) => list.setFilter("site", v)} options={sites} />
            <FilterSelect label="Approval" value={list.filterValues.approval ?? "all"} onChange={(v) => list.setFilter("approval", v)} options={opt(["none", "pending", "approved", "rejected", "signed"])} />
            <FilterSelect label="Expiry" value={list.filterValues.expiry ?? "all"} onChange={(v) => list.setFilter("expiry", v)} options={[{ value: "attention", label: "Needs attention" }, { value: "any", label: "Has expiry" }]} />
            <SortSelect value={list.sort} onChange={list.setSort} options={[{ value: "date", label: "Newest" }, { value: "name", label: "Name" }, { value: "expiry", label: "Expiry date" }]} />
          </Toolbar>
          {!ready ? <ListSkeleton /> : list.total === 0 ? <Empty title={list.hasFilters ? "No documents match" : "This folder is empty"} description="Upload a file to get started." icon={RiFileTextLine} action={list.hasFilters ? { label: "Clear filters", onClick: list.clear } : can("documents", "create") ? { label: "Upload document", onClick: () => dlg.openNew({ folderId: folder.startsWith("FLDR") ? folder : "" }) } : undefined} /> : (
            <>
              <ResponsiveTable
                label="Documents"
                rows={list.rows}
                rowKey={(d) => d.id}
                columns={[
                  { key: "n", header: "Document", cell: (d) => <Link href={`/documents/${d.id}`} className="block min-w-0"><div className="text-body-medium text-text-primary hover:underline">{d.name}</div><div className="text-caption-1-medium text-text-tertiary">{d.siteName}{d.projectName ? ` · ${d.projectName}` : ""}</div></Link> },
                  { key: "t", header: "Tags", cell: (d) => <DocTags d={d} /> },
                  { key: "v", header: "Ver.", cell: (d) => `v${Math.max(1, ...versions.items.filter((v) => v.documentId === d.id).map((v) => v.version))}` },
                  { key: "u", header: "Uploaded", cell: (d) => <div><div>{fmtDate(d.uploadedDate)}</div><div className="text-caption-1-medium text-text-tertiary">{d.uploadedBy} · {d.size}</div></div> },
                  { key: "a", header: "", cell: (d) => <Menu d={d} /> },
                ]}
                card={(d) => (
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2"><Link href={`/documents/${d.id}`} className="min-w-0"><div className="text-body-medium text-text-primary">{d.name}</div><div className="text-caption-1-medium text-text-tertiary">{d.siteName}</div></Link><Menu d={d} /></div>
                    <DocTags d={d} />
                    <CardRow label="Uploaded">{fmtDate(d.uploadedDate)}</CardRow>
                    <CardRow label="Size">{d.size}</CardRow>
                  </div>
                )}
              />
              <Pager page={list.page} totalPages={list.totalPages} total={list.total} onChange={list.setPage} />
            </>
          )}
        </div>
      </div>

      <FormDialog isOpen={dlg.isOpen} onOpenChange={dlg.setOpen} title={dlg.editId ? "Edit document" : "Upload document"} description={dlg.editId ? undefined : "Mock upload: the file is not stored, only its details."} size="lg" form={dlg.form} onValid={save} submitLabel={dlg.editId ? "Save" : "Add document"}>
        {!dlg.editId ? <UploadPicker error={dlg.form.formState.errors.fileName?.message} onFile={(f) => { dlg.form.setValue("fileName", f.name, { shouldValidate: true }); dlg.form.setValue("size", f.size); if (!dlg.form.getValues("name")) dlg.form.setValue("name", f.name.replace(/\.[^.]+$/, "")) }} /> : null}
        <FInput form={dlg.form} name="name" label="Name" wide />
        <FSelect form={dlg.form} name="type" label="Type" options={opt(DOC_TYPES)} />
        <FInput form={dlg.form} name="category" label="Category" />
        <FSelect form={dlg.form} name="folderId" label="Folder" options={folderOpts} />
        <FSelect form={dlg.form} name="siteName" label="Site" options={sites} />
        <FSelect form={dlg.form} name="projectName" label="Project (optional)" options={projectOpts} />
        <FSelect form={dlg.form} name="vendorName" label="Vendor (optional)" options={vendors.map((v) => ({ value: v.name, label: v.name }))} />
        <FInput form={dlg.form} name="tags" label="Tags (comma separated)" wide placeholder="structural, rev-B" />
        <FDate form={dlg.form} name="expiryDate" label="Expiry date (optional)" wide />
        <FTextarea form={dlg.form} name="description" label="Description" />
      </FormDialog>
      <FormDialog isOpen={fdlg.isOpen} onOpenChange={fdlg.setOpen} size="sm" title={fdlg.editId ? "Rename folder" : "New folder"} form={fdlg.form} onValid={(v) => { if (fdlg.editId) folders.update(fdlg.editId, { name: v.name }); else folders.add({ name: v.name, parentId: v.parentId || undefined, documentCount: 0 }); notifySaved("Folder") }}>
        <FInput form={fdlg.form} name="name" label="Folder name" wide />
        {!fdlg.editId ? <FSelect form={fdlg.form} name="parentId" label="Parent folder (optional)" options={folderOpts} wide /> : null}
      </FormDialog>
      <ConfirmDelete isOpen={!!deleting} onOpenChange={(o) => !o && setDeleting(null)} subject={deleting?.name ?? "document"} onConfirm={() => deleting && removeWithUndo(useDocumentsX, deleting.id, "Document")} />
      <ConfirmDelete isOpen={!!deleteFolder} onOpenChange={(o) => !o && setDeleteFolder(null)} subject={deleteFolder ? `folder ${deleteFolder.name} (documents become unfiled)` : "folder"} onConfirm={() => deleteFolder && removeFolder(deleteFolder)} />
    </Page>
  )
}
