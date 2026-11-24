"use client"

import type { ReactNode } from "react"
import type { FieldValues, UseFormReturn } from "react-hook-form"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal"

interface FormDialogProps<T extends FieldValues> {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  submitLabel?: string
  size?: "sm" | "md" | "lg" | "xl"
  form: UseFormReturn<T>
  /** Runs only when the zod schema passes; the dialog closes afterwards. */
  onValid: (values: T) => void
  children: ReactNode
}

/**
 * Like components/crud/FormModal but wired to react-hook-form: the dialog stays open and
 * shows field errors until the schema validates.
 */
export function FormDialog<T extends FieldValues>({
  isOpen,
  onOpenChange,
  title,
  description,
  submitLabel = "Save",
  size = "md",
  form,
  onValid,
  children,
}: FormDialogProps<T>) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size={size}>
      {({ close }) => (
        <form
          noValidate
          onSubmit={form.handleSubmit((values) => {
            onValid(values)
            close()
          })}
        >
          <ModalHeader title={title} description={description} />
          <ModalBody>
            <div className="flex flex-col gap-4">{children}</div>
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
