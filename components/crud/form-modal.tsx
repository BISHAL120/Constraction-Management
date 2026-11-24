"use client"

import type { FormEvent, ReactNode } from "react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalDialog, ModalFooter, ModalHeader } from "@/components/base/modal/modal"

interface FormModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  submitLabel?: string
  size?: "sm" | "md" | "lg" | "xl"
  /** Called on submit. Close happens automatically after it returns. */
  onSubmit: () => void
  children: ReactNode
}

/** Dialog wrapper for create/edit forms: header, scrolling body, Cancel + Submit. Fields go in children. */
export function FormModal({
  isOpen,
  onOpenChange,
  title,
  description,
  submitLabel = "Save",
  size = "md",
  onSubmit,
  children,
}: FormModalProps) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size={size}>
      {({ close }) => (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            onSubmit()
            close()
          }}
        >
          <ModalHeader title={title} description={description} />
          <ModalBody>{children}</ModalBody>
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
