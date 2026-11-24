"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/base/buttons/button"
import { Modal, ModalBody, ModalFooter, ModalHeader, type ModalSize } from "@/components/base/modal/modal"

/**
 * Controlled dialog whose body is a render function, so a form component can
 * call useForm inside it and start fresh every time the dialog opens.
 */
export function FormDialog({
  isOpen,
  onOpenChange,
  size = "md",
  children,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  size?: ModalSize
  children: (close: () => void) => ReactNode
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size={size}>
      {({ close }) => children(close)}
    </Modal>
  )
}

/**
 * Header, scrolling body and Cancel/Submit footer. Unlike a close-on-submit
 * wrapper, the caller closes the dialog only after validation passes
 * (call `close()` inside the react-hook-form submit handler).
 */
export function FormShell({
  title,
  description,
  submitLabel = "Save",
  onSubmit,
  close,
  children,
}: {
  title: string
  description?: string
  submitLabel?: string
  onSubmit: () => void
  close: () => void
  children: ReactNode
}) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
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
  )
}
