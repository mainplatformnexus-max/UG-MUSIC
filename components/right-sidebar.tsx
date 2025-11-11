"use client"

import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { ref, onValue } from "firebase/database"
import { database } from "@/lib/firebase"

interface Tag {
  id: string
  name: string
  icon: string
}

interface RecentSong {
  id: string
  title: string
  artist: string
  cover: string
  playedAt: number
}

interface FeaturedAlbum {
  id: string
  title: string
  cover: string
}

export default function RightSidebar() {
  const [tags, setTags] = useState<Tag[]>([])
  const [recentlyPlayed, setRecentlyPlayed] = useState<RecentSong[]>([])
  const [featuredAlbum, setFeaturedAlbum] = useState<FeaturedAlbum | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch tags from Firebase
    const tagsRef = ref(database, "tags")
    onValue(tagsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const tagsList = Object.entries(data).map(([id, tag]: any) => ({
          id,
          ...tag,
        }))
        setTags(tagsList)
      }
      setLoading(false)
    })

    // Fetch recently played from Firebase
    const recentRef = ref(database, "recentlyPlayed")
    onValue(recentRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const recentList = Object.entries(data).map(([id, song]: any) => ({
          id,
          ...song,
        }))
        // Sort by playedAt timestamp, most recent first
        setRecentlyPlayed(recentList.sort((a, b) => b.playedAt - a.playedAt))
      }
    })

    // Fetch featured album from Firebase
    const featuredRef = ref(database, "featuredAlbum")
    onValue(featuredRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setFeaturedAlbum(data)
      }
    })
  }, [])

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes} mins ago`
    if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`
    return `${days} day${days > 1 ? "s" : ""} ago`
  }

  return (
    <aside className="hidden md:flex w-80 flex-shrink-0 glass-dark border-l border-white/10 overflow-y-auto flex-col">
      <div className="p-6 space-y-6">
        {/* Tags Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Tags</h3>
            <Button variant="ghost" className="text-white/60 hover:text-white text-sm p-0 h-auto">
              More →
            </Button>
          </div>
          {loading ? (
            <div className="text-white/60 text-sm">Loading tags...</div>
          ) : tags.length === 0 ? (
            <div className="text-white/60 text-sm">No tags available. Admin can add tags from the admin panel.</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  className="glass rounded-full px-4 py-2 text-sm text-white hover:bg-white/10 transition-colors flex items-center gap-2"
                >
                  <span>{tag.icon}</span>
                  <span>{tag.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recently Played Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Played</h3>
            <Button variant="ghost" className="text-white/60 hover:text-white text-sm p-0 h-auto">
              See all
            </Button>
          </div>
          {recentlyPlayed.length === 0 ? (
            <div className="text-white/60 text-sm">No recently played songs yet.</div>
          ) : (
            <div className="space-y-3">
              {recentlyPlayed.map((song) => (
                <div key={song.id} className="flex items-center gap-3 group">
                  <div className="relative w-12 h-12 flex-shrink-0">
                    <img
                      src={song.cover || "/placeholder.svg"}
                      alt={song.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{song.title}</p>
                    <p className="text-white/50 text-xs truncate">{song.artist}</p>
                  </div>
                  <span className="text-white/40 text-xs flex-shrink-0">{formatTimeAgo(song.playedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Featured Album */}
        {featuredAlbum && (
          <section className="glass rounded-2xl overflow-hidden">
            <img
              src={featuredAlbum.cover || "/placeholder.svg"}
              alt={featuredAlbum.title}
              className="w-full aspect-square object-cover"
            />
            <div className="p-4 flex items-center justify-between">
              <p className="text-white font-medium">{featuredAlbum.title}</p>
              <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full glass text-white hover:bg-white/10">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </section>
        )}
      </div>
    </aside>
  )
}
