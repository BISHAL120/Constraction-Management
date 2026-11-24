"use client"

import { useState } from "react"
import { format } from "date-fns"
import { FormModal } from "@/components/crud/form-modal"
import { Input } from "@/components/base/input/input"
import { NumberField } from "@/components/base/number-field/number-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { useDemoToday } from "@/features/shared/demo-clock"
import { notifyCreated } from "@/lib/crud"
import { useExpenses, useMaterials, useMaterialVendors, useProjects, usePurchaseOrders, useSites, useWorkers } from "@/lib/store"
import { SiteStatus, WorkerRole } from "@/types"

interface DialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
)

function Pick({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <Select label={label} className="w-full" isRequired selectedKey={value || null} onSelectionChange={(k) => onChange(String(k))} placeholder="Select...">
      {options.map((o) => (
        <SelectItem key={o} id={o}>
          {o}
        </SelectItem>
      ))}
    </Select>
  )
}

export function AddSiteDialog({ isOpen, onOpenChange }: DialogProps) {
  const add = useSites((s) => s.add)
  const today = format(useDemoToday(), "yyyy-MM-dd")
  const [f, setF] = useState({ name: "", address: "", city: "Singapore", budget: 0, status: SiteStatus.Planning as string, start: today, end: "" })
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }))

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Add site"
      description="Register a new construction site."
      submitLabel="Create site"
      onSubmit={() => {
        add({
          name: f.name,
          address: f.address,
          city: f.city,
          state: "",
          status: f.status as SiteStatus,
          progress: 0,
          projectCount: 0,
          workerCount: 0,
          budget: f.budget,
          spent: 0,
          startDate: f.start,
          estimatedEndDate: f.end || f.start,
          description: "",
          projectIds: [],
        })
        notifyCreated("Site")
        setF({ ...f, name: "", address: "", budget: 0, end: "" })
      }}
    >
      <div className="flex flex-col gap-4">
        <Input label="Site name" isRequired value={f.name} onChange={(v) => set("name", v)} />
        <Input label="Address" isRequired value={f.address} onChange={(v) => set("address", v)} />
        <Grid>
          <Input label="City" isRequired value={f.city} onChange={(v) => set("city", v)} />
          <Pick label="Status" value={f.status} onChange={(v) => set("status", v)} options={Object.values(SiteStatus)} />
          <Input label="Start date" type="date" isRequired value={f.start} onChange={(v) => set("start", v)} />
          <Input label="Estimated end" type="date" value={f.end} onChange={(v) => set("end", v)} />
        </Grid>
        <NumberField label="Budget (SGD)" minValue={0} step={10000} value={f.budget} onChange={(v) => set("budget", Number.isFinite(v) ? v : 0)} />
      </div>
    </FormModal>
  )
}

export function AddWorkerDialog({ isOpen, onOpenChange }: DialogProps) {
  const add = useWorkers((s) => s.add)
  const today = format(useDemoToday(), "yyyy-MM-dd")
  const [f, setF] = useState({ name: "", role: WorkerRole.Laborer as string, phone: "", email: "", wage: 120, exp: 0 })
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }))

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Add worker"
      description="Add someone to the workforce roster."
      submitLabel="Add worker"
      onSubmit={() => {
        add({
          name: f.name,
          role: f.role as WorkerRole,
          phone: f.phone,
          email: f.email,
          avatarInitials: f.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]!.toUpperCase())
            .join(""),
          skills: [],
          experience: f.exp,
          dailyWage: f.wage,
          currentSite: "",
          currentProject: "",
          currentProjectId: "",
          teamName: "",
          teamId: "",
          status: "available",
          joinDate: today,
          rating: 0,
          attendance: [],
          workHistory: [],
          documents: [],
          certifications: [],
        })
        notifyCreated("Worker")
        setF({ ...f, name: "", phone: "", email: "", exp: 0 })
      }}
    >
      <div className="flex flex-col gap-4">
        <Input label="Full name" isRequired value={f.name} onChange={(v) => set("name", v)} />
        <Grid>
          <Pick label="Role" value={f.role} onChange={(v) => set("role", v)} options={Object.values(WorkerRole)} />
          <Input label="Phone" type="tel" isRequired value={f.phone} onChange={(v) => set("phone", v)} />
        </Grid>
        <Input label="Email" type="email" value={f.email} onChange={(v) => set("email", v)} />
        <Grid>
          <NumberField label="Daily wage (SGD)" minValue={0} value={f.wage} onChange={(v) => set("wage", Number.isFinite(v) ? v : 0)} />
          <NumberField label="Experience (years)" minValue={0} value={f.exp} onChange={(v) => set("exp", Number.isFinite(v) ? v : 0)} />
        </Grid>
      </div>
    </FormModal>
  )
}

export function OrderMaterialDialog({ isOpen, onOpenChange }: DialogProps) {
  const materials = useMaterials((s) => s.items)
  const vendors = useMaterialVendors((s) => s.items)
  const add = usePurchaseOrders((s) => s.add)
  const today = useDemoToday()
  const [material, setMaterial] = useState("")
  const [vendor, setVendor] = useState("")
  const [qty, setQty] = useState(10)
  const [delivery, setDelivery] = useState("")

  const picked = materials.find((m) => m.name === material)
  const price = picked?.unitPrice ?? 0

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Order material"
      description="Raise a purchase order with a supplier."
      submitLabel="Place order"
      onSubmit={() => {
        add({
          vendorName: vendor,
          materialName: material,
          quantity: qty,
          unitPrice: price,
          total: qty * price,
          status: "pending",
          orderDate: format(today, "yyyy-MM-dd"),
          deliveryDate: delivery || format(today, "yyyy-MM-dd"),
          siteName: picked?.siteName ?? "",
        })
        notifyCreated("Purchase order")
        setMaterial("")
        setQty(10)
      }}
    >
      <div className="flex flex-col gap-4">
        <Pick label="Material" value={material} onChange={setMaterial} options={materials.map((m) => m.name)} />
        <Pick label="Supplier" value={vendor} onChange={setVendor} options={vendors.map((v) => v.name)} />
        <Grid>
          <NumberField label={`Quantity${picked ? ` (${picked.unit})` : ""}`} minValue={1} value={qty} onChange={(v) => setQty(Number.isFinite(v) ? v : 1)} />
          <Input label="Delivery date" type="date" isRequired value={delivery} onChange={setDelivery} />
        </Grid>
        <p className="text-body-2-regular text-text-secondary">
          Unit price S${price.toLocaleString()} - total <span className="text-text-primary">S${(qty * price).toLocaleString()}</span>
          {picked ? ` - deliver to ${picked.siteName}` : ""}
        </p>
      </div>
    </FormModal>
  )
}

const CATEGORIES = ["Labour", "Materials", "Equipment", "Subcontractor", "Utilities", "Other"]

export function RecordExpenseDialog({ isOpen, onOpenChange }: DialogProps) {
  const sites = useSites((s) => s.items)
  const projects = useProjects((s) => s.items)
  const add = useExpenses((s) => s.add)
  const today = format(useDemoToday(), "yyyy-MM-dd")
  const [category, setCategory] = useState("Materials")
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState(today)
  const [site, setSite] = useState("")
  const [project, setProject] = useState("")

  const projectOptions = projects.filter((p) => p.siteName === site).map((p) => p.name)
  const projectValue = projectOptions.includes(project) ? project : (projectOptions[0] ?? "")

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="Record expense"
      description="Log a cost against a site and project."
      submitLabel="Save expense"
      onSubmit={() => {
        add({ category, description, amount, date, siteName: site, projectName: projectValue || "General" })
        notifyCreated("Expense")
        setDescription("")
        setAmount(0)
      }}
    >
      <div className="flex flex-col gap-4">
        <Grid>
          <Pick label="Category" value={category} onChange={setCategory} options={CATEGORIES} />
          <NumberField label="Amount (SGD)" minValue={0.01} isRequired value={amount || undefined} onChange={(v) => setAmount(Number.isFinite(v) ? v : 0)} />
        </Grid>
        <Input label="Description" isRequired value={description} onChange={setDescription} />
        <Grid>
          <Pick label="Site" value={site} onChange={setSite} options={sites.map((s) => s.name)} />
          {projectOptions.length > 0 ? (
            <Pick label="Project" value={projectValue} onChange={setProject} options={projectOptions} />
          ) : (
            <Input label="Project" value="General" isReadOnly />
          )}
        </Grid>
        <Input label="Date" type="date" isRequired value={date} onChange={setDate} />
      </div>
    </FormModal>
  )
}
