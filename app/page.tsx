"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { PatternCard } from "@/components/pattern-card"
import { Header } from "@/components/header"
import { PatternDetailModal } from "@/components/pattern-detail-modal"
import { AdminPanel } from "@/components/admin-panel"
import { Input } from "@/components/ui/input"
import { Search, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Pattern {
  id: string
  title: string
  author_name: string
  pattern_data: string
  description: string | null
  created_at: string
  featured: boolean
}

export default function HomePage() {
  const [featuredPatterns, setFeaturedPatterns] = useState<Pattern[]>([])
  const [allPatterns, setAllPatterns] = useState<Pattern[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredPatterns, setFilteredPatterns] = useState<Pattern[]>([])
  const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null)
  const [isAdminOpen, setIsAdminOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPatterns()
  }, [])

  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      const filtered = allPatterns.filter(
        (p) => p.title.toLowerCase().includes(query) || p.author_name.toLowerCase().includes(query),
      )
      setFilteredPatterns(filtered)
    } else {
      setFilteredPatterns(featuredPatterns)
    }
  }, [searchQuery, featuredPatterns, allPatterns])

  const loadPatterns = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()

      const { data: all } = await supabase.from("patterns").select("*").order("created_at", { ascending: false })

      const { data: featured } = await supabase
        .from("patterns")
        .select("*")
        .eq("featured", true)
        .order("created_at", { ascending: false })

      setAllPatterns(all || [])
      setFeaturedPatterns(featured || [])
      setFilteredPatterns(featured || [])
    } catch (error) {
      console.error("[v0] Error loading patterns:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950">
      <Header onPatternsUpdate={loadPatterns} />

      <main className="container max-w-7xl mx-auto px-4 py-8 space-y-12">
        {/* Hero Section */}
        <section className="text-center py-12 space-y-6">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Pattern Community Hub
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover, share, and download patterns for Morg&apos;s Game of Life. Join the community and contribute your
            own creations.
          </p>

          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search patterns by name or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card/50 backdrop-blur border-border/50 h-12 text-base"
            />
          </div>
        </section>

        {/* Featured Patterns */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-1 w-12 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full" />
            <h2 className="text-3xl font-bold text-white">{searchQuery ? "Search Results" : "Featured Patterns"}</h2>
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground py-12">Loading patterns...</p>
          ) : filteredPatterns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPatterns.map((pattern) => (
                <PatternCard
                  key={pattern.id}
                  id={pattern.id}
                  title={pattern.title}
                  authorName={pattern.author_name}
                  patternData={pattern.pattern_data}
                  description={pattern.description || undefined}
                  createdAt={pattern.created_at}
                  onClick={() => setSelectedPattern(pattern)}
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              {searchQuery ? "No patterns found matching your search." : "No featured patterns yet."}
            </p>
          )}
        </section>
      </main>

      <footer className="border-t border-border/50 py-8 mt-16">
        <div className="container max-w-7xl mx-auto px-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Developed by Morgan McDonald - Inspired by Conway&apos;s Game of Life
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsAdminOpen(true)}
            className="text-muted-foreground hover:text-purple-400"
          >
            <Shield className="h-4 w-4 mr-2" />
            Admin
          </Button>
        </div>
      </footer>

      {/* Pattern Detail Modal */}
      {selectedPattern && (
        <PatternDetailModal
          isOpen={!!selectedPattern}
          onClose={() => setSelectedPattern(null)}
          pattern={selectedPattern}
        />
      )}

      {/* Admin Panel */}
      <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} onUpdate={loadPatterns} />
    </div>
  )
}
