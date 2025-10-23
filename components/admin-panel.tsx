"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { Shield, Star, Trash2, Users } from "lucide-react"

interface Pattern {
  id: string
  title: string
  author_name: string
  author_id: string
  featured: boolean
  created_at: string
}

interface UserInfo {
  author_id: string
  author_name: string
  pattern_count: number
  latest_upload: string
}

interface AdminPanelProps {
  isOpen: boolean
  onClose: () => void
  onUpdate?: () => void
}

export function AdminPanel({ isOpen, onClose, onUpdate }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [code, setCode] = useState("")
  const [patterns, setPatterns] = useState<Pattern[]>([])
  const [users, setUsers] = useState<UserInfo[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleAuth = async () => {
    if (code === "821777") {
      setIsAuthenticated(true)
      setError(null)
      await Promise.all([loadPatterns(), loadUsers()])
    } else {
      setError("Invalid admin code")
    }
  }

  const loadPatterns = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("patterns")
        .select("id, title, author_name, author_id, featured, created_at")
        .order("created_at", { ascending: false })

      if (error) throw error
      setPatterns(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load patterns")
    } finally {
      setIsLoading(false)
    }
  }

  const loadUsers = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("patterns").select("author_id, author_name, created_at")

      if (error) throw error

      // Group by author_id and count patterns
      const userMap = new Map<string, UserInfo>()
      data?.forEach((pattern) => {
        const existing = userMap.get(pattern.author_id)
        if (existing) {
          existing.pattern_count++
          if (new Date(pattern.created_at) > new Date(existing.latest_upload)) {
            existing.latest_upload = pattern.created_at
          }
        } else {
          userMap.set(pattern.author_id, {
            author_id: pattern.author_id,
            author_name: pattern.author_name,
            pattern_count: 1,
            latest_upload: pattern.created_at,
          })
        }
      })

      setUsers(Array.from(userMap.values()).sort((a, b) => b.pattern_count - a.pattern_count))
    } catch (err) {
      console.error("[v0] Error loading users:", err)
    }
  }

  const toggleFeatured = async (patternId: string, currentFeatured: boolean) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("patterns").update({ featured: !currentFeatured }).eq("id", patternId)

      if (error) throw error

      setPatterns(patterns.map((p) => (p.id === patternId ? { ...p, featured: !currentFeatured } : p)))
      onUpdate?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update pattern")
    }
  }

  const deletePattern = async (patternId: string) => {
    if (!confirm("Are you sure you want to delete this pattern? This action cannot be undone.")) {
      return
    }

    try {
      const supabase = createClient()
      const { error } = await supabase.from("patterns").delete().eq("id", patternId)

      if (error) throw error

      setPatterns(patterns.filter((p) => p.id !== patternId))
      await loadUsers() // Refresh user counts
      onUpdate?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete pattern")
    }
  }

  const handleClose = () => {
    setIsAuthenticated(false)
    setCode("")
    setPatterns([])
    setUsers([])
    setError(null)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-950/95 backdrop-blur border-purple-500/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Shield className="h-6 w-6 text-purple-400" />
            <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Admin Panel
            </span>
          </DialogTitle>
        </DialogHeader>

        {!isAuthenticated ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-code">Enter Admin Code</Label>
              <Input
                id="admin-code"
                type="password"
                placeholder="Enter code..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAuth()}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button onClick={handleAuth} className="w-full bg-purple-600 hover:bg-purple-700">
              Authenticate
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="patterns" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="patterns">Patterns</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
            </TabsList>

            <TabsContent value="patterns" className="space-y-4 py-4">
              {isLoading ? (
                <p className="text-center text-muted-foreground">Loading patterns...</p>
              ) : (
                <div className="space-y-3">
                  {patterns.map((pattern) => (
                    <Card key={pattern.id} className="bg-card/50 backdrop-blur border-border/50">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-base">{pattern.title}</CardTitle>
                            <CardDescription className="text-xs">
                              by {pattern.author_name} • {new Date(pattern.created_at).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deletePattern(pattern.id)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <div className="flex items-center gap-2">
                              <Star
                                className={`h-4 w-4 ${pattern.featured ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"}`}
                              />
                              <Switch
                                checked={pattern.featured}
                                onCheckedChange={() => toggleFeatured(pattern.id, pattern.featured)}
                              />
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
            </TabsContent>

            <TabsContent value="users" className="space-y-4 py-4">
              <div className="space-y-3">
                {users.map((user) => (
                  <Card key={user.author_id} className="bg-card/50 backdrop-blur border-border/50">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Users className="h-4 w-4 text-purple-400" />
                            {user.author_name}
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {user.pattern_count} pattern{user.pattern_count !== 1 ? "s" : ""} • Last upload:{" "}
                            {new Date(user.latest_upload).toLocaleDateString()}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  )
}
