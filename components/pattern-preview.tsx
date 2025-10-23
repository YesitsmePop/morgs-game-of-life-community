"use client"

import { useEffect, useRef } from "react"

interface PatternPreviewProps {
  patternData: string
  size?: number
  cellSize?: number
}

export function PatternPreview({ patternData, size = 200, cellSize = 8 }: PatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas with black background
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, size, size)

    // Parse pattern data
    const lines = patternData.trim().split("\n")
    const cells: [number, number][] = []

    for (const line of lines) {
      const [x, y] = line.split(",").map(Number)
      if (!isNaN(x) && !isNaN(y)) {
        cells.push([x, y])
      }
    }

    if (cells.length === 0) return

    // Find bounds
    const xs = cells.map((c) => c[0])
    const ys = cells.map((c) => c[1])
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)

    const patternWidth = maxX - minX + 1
    const patternHeight = maxY - minY + 1

    // Calculate scale to fit pattern in canvas
    const scale = Math.min(size / (patternWidth * cellSize), size / (patternHeight * cellSize), 1)
    const actualCellSize = cellSize * scale

    // Center the pattern
    const offsetX = (size - patternWidth * actualCellSize) / 2
    const offsetY = (size - patternHeight * actualCellSize) / 2

    // Draw cells in purple
    ctx.fillStyle = "#a855f7"
    for (const [x, y] of cells) {
      const drawX = offsetX + (x - minX) * actualCellSize
      const drawY = offsetY + (y - minY) * actualCellSize
      ctx.fillRect(drawX, drawY, actualCellSize - 1, actualCellSize - 1)
    }
  }, [patternData, size, cellSize])

  return <canvas ref={canvasRef} width={size} height={size} className="rounded-md" />
}
