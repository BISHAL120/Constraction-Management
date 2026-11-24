"use client"

import type { ReactNode } from "react"
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"
import { Input } from "@/components/base/input/input"
import { NumberField } from "@/components/base/number-field/number-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Textarea } from "@/components/base/textarea/textarea"
import type { Option } from "./ui"

interface Base<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
  hint?: ReactNode
}

export function TextF<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  type = "text",
  placeholder,
  isRequired,
}: Base<T> & { type?: string; placeholder?: string; isRequired?: boolean }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          label={label}
          hint={hint}
          type={type}
          placeholder={placeholder}
          isRequired={isRequired}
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

export function AreaF<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  rows = 3,
  placeholder,
}: Base<T> & { rows?: number; placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Textarea
          label={label}
          hint={fieldState.error?.message ?? hint}
          rows={rows}
          placeholder={placeholder}
          value={(field.value as string | undefined) ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!fieldState.error}
        />
      )}
    />
  )
}

export function NumF<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  min = 0,
  max,
  currency,
}: Base<T> & { min?: number; max?: number; currency?: boolean }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberField
          label={label}
          hint={fieldState.error?.message ?? hint}
          minValue={min}
          maxValue={max}
          value={Number.isFinite(field.value) ? (field.value as number) : NaN}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!fieldState.error}
          formatOptions={currency ? { style: "currency", currency: "SGD", maximumFractionDigits: 0 } : undefined}
        />
      )}
    />
  )
}

export function SelF<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = "Select",
}: Base<T> & { options: Option[]; placeholder?: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1">
          <Select
            label={label}
            placeholder={placeholder}
            selectedKey={(field.value as string | undefined) || null}
            onSelectionChange={(k) => field.onChange(k == null ? "" : String(k))}
            isInvalid={!!fieldState.error}
            className="w-full"
            triggerClassName="w-full"
          >
            {options.map((o) => (
              <SelectItem key={o.value} id={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </Select>
          {fieldState.error ? (
            <span className="text-caption-1-medium text-notification-error-foreground">{fieldState.error.message}</span>
          ) : null}
        </div>
      )}
    />
  )
}

export function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
}

export const toOptions = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }))
