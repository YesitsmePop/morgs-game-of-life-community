"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PatternPreview } from "./pattern-preview"
import { Download, Calendar, User } from "lucide-react"

interface PatternDetailModalProps {
  isOpen: boolean
  onClose: () => void
  pattern: {
    id: string
    title: string
    author_name: string
    pattern_data: string
    description?: string
    created_at: string
  }
}

export function PatternDetailModal({ isOpen, onClose, pattern }: PatternDetailModalProps) {
  const downloadPattern = () => {
    const fileContent = `[${pattern.title}]\n${pattern.pattern_data}`
    const blob = new Blob([fileContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${pattern.title.toLowerCase().replace(/\s+/g, "-")}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-950/95 backdrop-blur border-purple-500/30">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            {pattern.title}
          </DialogTitle>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="h-4 w-4" />
              {pattern.author_name}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(pattern.created_at).toLocaleDateString()}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Pattern Preview */}
          <div className="flex justify-center bg-black rounded-md p-6">
            <PatternPreview patternData={pattern.pattern_data} size={400} cellSize={8} />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-white">Description</h3>
            {pattern.description ? (
              <p className="text-muted-foreground leading-relaxed">{pattern.description}</p>
            ) : (
              <p className="text-muted-foreground italic">No description provided.</p>
            )}
          </div>

          {/* Pattern Data */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-white">Pattern Data</h3>
            <p className="text-sm text-muted-foreground">Coordinate format: x,y (one per line)</p>
            <pre className="bg-black p-4 rounded-md text-xs text-cyan-400 overflow-auto max-h-48 font-mono">
              {pattern.pattern_data}
            </pre>
          </div>

          {/* Download Button */}
          <Button onClick={downloadPattern} size="lg" className="w-full bg-purple-600 hover:bg-purple-700">
            <Download className="mr-2 h-5 w-5" />
            Download Pattern
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
