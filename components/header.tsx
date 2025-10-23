"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { Upload, LogIn, LogOut } from "lucide-react"
import type { User } from "@supabase/supabase-js"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { PatternDetailModal } from "@/components/pattern-detail-modal"

interface HeaderProps {
  onPatternsUpdate?: () => void
}

export function Header({ onPatternsUpdate }: HeaderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [showAllPatterns, setShowAllPatterns] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    // Get initial user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container max-w-7xl mx-auto px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="text-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent leading-tight">
              MORG&apos;S
            </h1>
            <h2 className="text-lg font-bold text-white leading-tight">GAME OF LIFE</h2>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-cyan-500/50 hover:bg-cyan-500/10 bg-transparent"
          >
            <a href="https://morgs-game-of-life.vercel.app" target="_blank" rel="noopener noreferrer">
              Return to Sim
            </a>
          </Button>

          {user ? (
            <>
              <Button
                onClick={() => setShowAllPatterns(true)}
                variant="outline"
                size="sm"
                className="border-purple-500/50 hover:bg-purple-500/10 bg-transparent"
              >
                View All Patterns
              </Button>
              <Button asChild size="sm" className="bg-purple-600 hover:bg-purple-700">
                <Link href="/upload">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Pattern
                </Link>
              </Button>
              <Button onClick={handleSignOut} variant="ghost" size="sm">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">
                <LogIn className="mr-2 h-4 w-4" />
                Login
              </Link>
            </Button>
          )}
        </div>
      </div>

      {showAllPatterns && user && (
        <ViewAllPatternsModal
          isOpen={showAllPatterns}
          onClose={() => {
            setShowAllPatterns(false)
            onPatternsUpdate?.()
          }}
          userId={user.id}
        />
      )}
    </header>
  )
}

function ViewAllPatternsModal({ isOpen, onClose, userId }: { isOpen: boolean; onClose: () => void; userId: string }) {
  const [patterns, setPatterns] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPattern, setSelectedPattern] = useState<any | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadAllPatterns()
    }
  }, [isOpen])

  const loadAllPatterns = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("patterns")
        .select("*")
        .eq("author_id", userId)
        .order("created_at", { ascending: false })
      setPatterns(data || [])
    } catch (error) {
      console.error("[v0] Error loading patterns:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-950/95 backdrop-blur border-purple-500/30">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              My Patterns
            </DialogTitle>
          </DialogHeader>

          {isLoading ? (
            <p className="text-center text-muted-foreground py-12">Loading patterns...</p>
          ) : patterns.length > 0 ? (
            <div className="space-y-3 py-4">
              {patterns.map((pattern) => (
                <Card
                  key={pattern.id}
                  className="bg-card/50 backdrop-blur border-border/50 cursor-pointer hover:bg-card/70 transition-colors"
                  onClick={() => setSelectedPattern(pattern)}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{pattern.title}</CardTitle>
                    <CardDescription className="text-xs">
                      Uploaded {new Date(pattern.created_at).toLocaleDateString()}
                      {pattern.description &&
                        ` • ${pattern.description.slice(0, 100)}${pattern.description.length > 100 ? "..." : ""}`}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">You haven&apos;t uploaded any patterns yet.</p>
          )}
        </DialogContent>
      </Dialog>

      {selectedPattern && (
        <PatternDetailModal
          isOpen={!!selectedPattern}
          onClose={() => setSelectedPattern(null)}
          pattern={selectedPattern}
        />
      )}
    </>
  )
}
