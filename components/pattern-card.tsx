"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PatternPreview } from "./pattern-preview"

interface PatternCardProps {
  id: string
  title: string
  authorName: string
  patternData: string
  description?: string
  createdAt: string
  onClick: () => void
}

export function PatternCard({ title, authorName, patternData, description, onClick }: PatternCardProps) {
  return (
    <Card
      onClick={onClick}
      className="group cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/20 bg-card/50 backdrop-blur border-border/50 h-full"
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-lg group-hover:text-cyan-400 transition-colors">{title}</CardTitle>
        <CardDescription className="text-xs">by {authorName}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center bg-black rounded-md p-2">
          <PatternPreview patternData={patternData} size={180} cellSize={6} />
        </div>
        {description && <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{description}</p>}
      </CardContent>
    </Card>
  )
}
