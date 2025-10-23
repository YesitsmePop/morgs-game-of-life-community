"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PatternPreview } from "./pattern-preview"
import { Upload, FileText } from "lucide-react"
import type { User } from "@supabase/supabase-js"

interface UploadFormProps {
  user: User
}

export function UploadForm({ user }: UploadFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [patternData, setPatternData] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const lines = content.trim().split("\n")

      // Check if first line is a name in square brackets
      if (lines.length > 0 && lines[0].trim().startsWith("[") && lines[0].trim().endsWith("]")) {
        const extractedName = lines[0].trim().slice(1, -1) // Remove [ and ]
        setTitle(extractedName)
        // Set pattern data to everything after the first line
        setPatternData(lines.slice(1).join("\n"))
      } else {
        // If no name in brackets, use the whole content
        setPatternData(content)
      }
    }
    reader.readAsText(file)
  }

  const validatePatternData = (data: string): boolean => {
    const lines = data.trim().split("\n")
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const parts = trimmed.split(",")
      if (parts.length !== 2) return false
      const [x, y] = parts.map(Number)
      if (isNaN(x) || isNaN(y)) return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    if (!title.trim()) {
      setError("Title is required")
      setIsLoading(false)
      return
    }

    if (!patternData.trim()) {
      setError("Pattern data is required")
      setIsLoading(false)
      return
    }

    if (!validatePatternData(patternData)) {
      setError("Invalid pattern data format. Each line should be in the format: x,y")
      setIsLoading(false)
      return
    }

    try {
      const supabase = createClient()

      // Get user's display name from metadata
      const displayName = user.user_metadata?.display_name || user.email?.split("@")[0] || "Anonymous"

      const { error: insertError } = await supabase.from("patterns").insert({
        title: title.trim(),
        description: description.trim() || null,
        pattern_data: patternData.trim(),
        author_id: user.id,
        author_name: displayName,
        featured: false,
      })

      if (insertError) throw insertError

      router.push("/")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload pattern")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle>Pattern Details</CardTitle>
          <CardDescription>Provide information about your pattern</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Glider Gun"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your pattern, its behavior, or any interesting properties..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle>Pattern Data</CardTitle>
          <CardDescription>Upload a file or paste coordinates (format: x,y per line)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload">Upload Pattern File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file-upload"
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or paste coordinates</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pattern-data">Pattern Coordinates *</Label>
            <Textarea
              id="pattern-data"
              placeholder="0,0&#10;1,0&#10;2,0&#10;1,1&#10;1,2"
              value={patternData}
              onChange={(e) => setPatternData(e.target.value)}
              rows={8}
              className="font-mono text-sm"
              required
            />
          </div>

          {patternData && validatePatternData(patternData) && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="flex justify-center bg-black rounded-md p-4">
                <PatternPreview patternData={patternData} size={300} cellSize={8} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-md">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full bg-purple-600 hover:bg-purple-700" disabled={isLoading}>
        <Upload className="mr-2 h-5 w-5" />
        {isLoading ? "Uploading..." : "Upload Pattern"}
      </Button>
    </form>
  )
}
