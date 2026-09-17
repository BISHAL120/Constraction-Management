"use client"

import { useState, useCallback, useRef, useEffect } from "react"

export interface DragDropResult {
  taskId: string
  fromStatus: string
  toStatus: string
  insertAtIndex: number
}

interface UseDragAndDropOptions {
  onDrop?: (result: DragDropResult) => void
}

export function useDragAndDrop({ onDrop }: UseDragAndDropOptions = {}) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null)
  const [hoveredColumn, setHoveredColumn] = useState<string | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
  const dragDataRef = useRef<{ taskId: string; fromStatus: string } | null>(null)

  const handleDragStart = useCallback(
    (e: React.DragEvent, taskId: string, fromStatus: string) => {
      dragDataRef.current = { taskId, fromStatus }
      setDraggedItemId(taskId)
      e.dataTransfer.setData("text/plain", JSON.stringify({ taskId, fromStatus }))
      e.dataTransfer.effectAllowed = "move"
      // Create a transparent drag image so we can render our own preview
      const canvas = document.createElement("canvas")
      canvas.width = 1
      canvas.height = 1
      e.dataTransfer.setDragImage(canvas, 0, 0)
      setMousePos({ x: e.clientX, y: e.clientY })
    },
    [],
  )

  const handleDragOver = useCallback(
    (e: React.DragEvent, columnKey: string, cardElements: HTMLElement[]) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      setHoveredColumn(columnKey)
      setMousePos({ x: e.clientX, y: e.clientY })

      // Calculate insertion index based on cursor Y position relative to cards
      if (cardElements.length === 0) {
        setDropIndex(0)
      } else {
        const mouseY = e.clientY
        let insertIdx = cardElements.length
        for (let i = 0; i < cardElements.length; i++) {
          const rect = cardElements[i].getBoundingClientRect()
          const midY = rect.top + rect.height / 2
          if (mouseY < midY) {
            insertIdx = i
            break
          }
        }
        setDropIndex(insertIdx)
      }
    },
    [],
  )

  const handleDragLeave = useCallback(() => {
    setHoveredColumn(null)
    setDropIndex(null)
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggedItemId(null)
    setHoveredColumn(null)
    setDropIndex(null)
    setMousePos(null)
    dragDataRef.current = null
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent, toStatus: string) => {
      e.preventDefault()
      const data = dragDataRef.current
      if (data) {
        onDrop?.({
          taskId: data.taskId,
          fromStatus: data.fromStatus,
          toStatus,
          insertAtIndex: dropIndex ?? 0,
        })
      }
      setDraggedItemId(null)
      setHoveredColumn(null)
      setDropIndex(null)
      setMousePos(null)
      dragDataRef.current = null
    },
    [onDrop, dropIndex],
  )

  return {
    draggedItemId,
    hoveredColumn,
    dropIndex,
    mousePos,
    handlers: {
      handleDragStart,
      handleDragOver,
      handleDrop,
      handleDragEnd,
      handleDragLeave,
    },
  }
}
