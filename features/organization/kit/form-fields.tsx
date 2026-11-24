"use client"

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"
import { Input } from "@/components/base/input/input"
import { NumberField } from "@/components/base/number-field/number-field"
import { Select, SelectItem } from "@/components/base/select/select"
import { Switch } from "@/components/base/switch/switch"
import { Textarea } from "@/components/base/textarea/textarea"

interface Base<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
  label: string
  hint?: string
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  type,
  placeholder,
}: Base<T> & { type?: string; placeholder?: string }) {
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
          value={(field.value ?? "") as string}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!fieldState.error}
          errorMessage={fieldState.error?.message}
        />
      )}
    />
  )
}

export function FormTextarea<T extends FieldValues>({ control, name, label, hint }: Base<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Textarea
          label={label}
          value={(field.value ?? "") as string}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={!!fieldState.error}
          hint={fieldState.error?.message ?? hint}
        />
      )}
    />
  )
}

export function FormNumber<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  minValue,
  maxValue,
  formatOptions,
}: Base<T> & { minValue?: number; maxValue?: number; formatOptions?: Intl.NumberFormatOptions }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberField
          label={label}
          hint={fieldState.error?.message ?? hint}
          value={typeof field.value === "number" ? field.value : NaN}
          onChange={(v) => field.onChange(Number.isNaN(v) ? null : v)}
          onBlur={field.onBlur}
          minValue={minValue}
          maxValue={maxValue}
          formatOptions={formatOptions}
          isInvalid={!!fieldState.error}
        />
      )}
    />
  )
}

export function FormSelect<T extends FieldValues>({
  control,
  name,
  label,
  options,
}: Base<T> & { options: { value: string; label: string }[] }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1">
          <Select
            label={label}
            className="w-full"
            selectedKey={(field.value ?? null) as string | null}
            onSelectionChange={(k) => field.onChange(k === null ? "" : String(k))}
            isInvalid={!!fieldState.error}
          >
            {options.map((o) => (
              <SelectItem key={o.value} id={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </Select>
          {fieldState.error && <p className="text-caption-1-medium text-text-error-primary">{fieldState.error.message}</p>}
        </div>
      )}
    />
  )
}

export function FormSwitch<T extends FieldValues>({ control, name, label }: Base<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Switch isSelected={!!field.value} onChange={field.onChange}>
          {label}
        </Switch>
      )}
    />
  )
}

/** Plain select (not form bound) for filters. */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
  isDisabled,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  className?: string
  isDisabled?: boolean
}) {
  return (
    <Select
      aria-label={label}
      className={className}
      isDisabled={isDisabled}
      selectedKey={value}
      onSelectionChange={(k) => onChange(String(k))}
    >
      {options.map((o) => (
        <SelectItem key={o.value} id={o.value}>
          {o.label}
        </SelectItem>
      ))}
    </Select>
  )
}
