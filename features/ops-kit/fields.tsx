"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { Controller, useForm, type DefaultValues, type FieldValues, type Path, type Resolver, type UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { z } from "zod"
import { parseDate } from "@internationalized/date"
import { Button } from "@/components/base/buttons/button"
import { DatePicker } from "@/components/base/date-picker/date-picker"
import { Input } from "@/components/base/input/input"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"
import { NumberField } from "@/components/base/number-field/number-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Textarea } from "@/components/base/textarea/textarea"
import type { Opt } from "./ui"

/** Dialog state + RHF form bound to a zod schema. `openNew()` / `openEdit(values, id)`. */
export function useFormDialog<T extends FieldValues>(schema: z.ZodType<T>, empty: DefaultValues<T>) {
  const form = useForm<T>({
    resolver: zodResolver(schema as never) as unknown as Resolver<T>,
    defaultValues: empty,
  })
  const [isOpen, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  return {
    form,
    isOpen,
    setOpen,
    editId,
    openNew(values?: Partial<T>) {
      setEditId(null)
      form.reset({ ...empty, ...values } as DefaultValues<T>)
      setOpen(true)
    },
    openEdit(values: Partial<T>, id: string) {
      setEditId(id)
      form.reset({ ...empty, ...values } as DefaultValues<T>)
      setOpen(true)
    },
  }
}

/** Validation-aware dialog: stays open until the form is valid. */
export function FormDialog<T extends FieldValues>({
  isOpen,
  onOpenChange,
  title,
  description,
  size = "md",
  submitLabel = "Save",
  form,
  onValid,
  children,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description?: string
  size?: "sm" | "md" | "lg" | "xl"
  submitLabel?: string
  form: UseFormReturn<T>
  onValid: (values: T) => void
  children: ReactNode
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size={size}>
      {({ close }) => (
        <form
          noValidate
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            void form.handleSubmit((v) => {
              onValid(v)
              close()
            })(e)
          }}
        >
          <ModalHeader title={title} description={description} />
          <ModalBody>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" type="button" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </ModalFooter>
        </form>
      )}
    </Modal>
  )
}

interface FieldProps<T extends FieldValues> {
  form: UseFormReturn<T>
  name: Path<T>
  label: string
  wide?: boolean
}

const span = (wide?: boolean) => (wide ? "sm:col-span-2" : undefined)

export function FInput<T extends FieldValues>({ form, name, label, wide, placeholder, type }: FieldProps<T> & { placeholder?: string; type?: string }) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          className={span(wide)}
          label={label}
          type={type}
          placeholder={placeholder}
          value={(field.value as string | undefined) ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!fieldState.error}
          errorMessage={fieldState.error?.message}
        />
      )}
    />
  )
}

export function FTextarea<T extends FieldValues>({ form, name, label, wide = true, rows = 3 }: FieldProps<T> & { rows?: number }) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Textarea
          className={span(wide)}
          label={label}
          rows={rows}
          value={(field.value as string | undefined) ?? ""}
          onChange={field.onChange}
          isInvalid={!!fieldState.error}
          hint={fieldState.error?.message}
        />
      )}
    />
  )
}

export function FNumber<T extends FieldValues>({
  form, name, label, wide, min = 0, max, money, step,
}: FieldProps<T> & { min?: number; max?: number; money?: boolean; step?: number }) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <div className={span(wide)}>
          <NumberField
            label={label}
            minValue={min}
            maxValue={max}
            step={step}
            value={Number.isFinite(field.value) ? (field.value as number) : (undefined as unknown as number)}
            onChange={(v) => field.onChange(Number.isNaN(v) ? 0 : v)}
            formatOptions={money ? { style: "currency", currency: "SGD", maximumFractionDigits: 2 } : { maximumFractionDigits: 2 }}
            isInvalid={!!fieldState.error}
          />
          {fieldState.error ? <p className="mt-1 text-caption-1-medium text-text-error-primary">{fieldState.error.message}</p> : null}
        </div>
      )}
    />
  )
}

export function FSelect<T extends FieldValues>({ form, name, label, wide, options, placeholder = "Select..." }: FieldProps<T> & { options: Opt[]; placeholder?: string }) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <div className={span(wide)}>
          <Select
            label={label}
            className="w-full"
            triggerClassName="w-full"
            placeholder={placeholder}
            selectedKey={(field.value as string) || null}
            onSelectionChange={(k) => field.onChange(k == null ? "" : String(k))}
            isInvalid={!!fieldState.error}
          >
            {options.map((o) => (
              <SelectItem key={o.value} id={o.value} textValue={o.label}>
                {o.label}
              </SelectItem>
            ))}
          </Select>
          {fieldState.error ? <p className="mt-1 text-caption-1-medium text-text-error-primary">{fieldState.error.message}</p> : null}
        </div>
      )}
    />
  )
}

function safeParse(s?: string) {
  try {
    return s ? parseDate(s) : null
  } catch {
    return null
  }
}

export function DateInput({ label, value, onChange, error, wide }: { label: string; value?: string; onChange: (v: string) => void; error?: string; wide?: boolean }) {
  return (
    <div className={span(wide)}>
      <span className="mb-1.5 block text-body-medium text-text-primary">{label}</span>
      <DatePicker aria-label={label} className="w-full" value={safeParse(value)} onChange={(d) => onChange(d ? d.toString() : "")} />
      {error ? <p className="mt-1 text-caption-1-medium text-text-error-primary">{error}</p> : null}
    </div>
  )
}

export function FDate<T extends FieldValues>({ form, name, label, wide }: FieldProps<T>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <DateInput label={label} wide={wide} value={field.value as string} onChange={field.onChange} error={fieldState.error?.message} />
      )}
    />
  )
}

/** Plain (non-form) select for inline controls. */
export function PlainSelect({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: Opt[]; className?: string }) {
  return (
    <Select label={label} className={className ?? "w-full"} triggerClassName="w-full" selectedKey={value || null} onSelectionChange={(k) => onChange(k == null ? "" : String(k))}>
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value} textValue={o.label}>
          {o.label}
        </SelectItem>
      ))}
    </Select>
  )
}
