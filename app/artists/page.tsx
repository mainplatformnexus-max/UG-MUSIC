"use client"

import { useState, useEffect } from "react"
import { ref, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import Sidebar from "@/components/sidebar"
import RightSidebar from "@/components/right-sidebar"
import MusicPlayer from "@/components/music-player"
import AnimatedBackground from "@/components/animated-background"
import { Button } from "@/components/ui/button"
import { Play, ChevronLeft, ChevronRight, User } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

interface Artist {
  id: string
  name: string
  bio?: string
  photoUrl?: string
  genre?: string
  monthlyListeners?: number
  createdAt: number
}

export default function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTrack, setCurrentTrack] = useState<{
    title: string
    artist: string
    audioUrl: string
  } | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    const artistsRef = ref(database, "artists")
    const unsubscribe = onValue(artistsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const artistsArray = Object.entries(data).map(([id, artist]: [string, any]) => ({
          id,
          ...artist,
        }))
        setArtists(artistsArray.sort((a, b) => b.createdAt - a.createdAt))
      } else {
        setArtists([])
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <AnimatedBackground />

      <div className="relative z-10 flex h-full">
        <Sidebar />

        <div className="relative flex-1 flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-8 h-8 rounded-full glass text-white hover:bg-white/10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-8 h-8 rounded-full glass text-white hover:bg-white/10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Page Title */}
              <div className="space-y-2">
                <h1 className="text-4xl font-bold text-white">Artists</h1>
                <p className="text-white/60">{artists.length} artists in your library</p>
              </div>

              {/* Artists Grid */}
              {loading ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <User className="w-12 h-12 text-white/40 mx-auto mb-4 animate-pulse" />
                  <p className="text-white/60">Loading artists...</p>
                </div>
              ) : artists.length === 0 ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <User className="w-12 h-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60">No artists found</p>
                  <p className="text-white/40 text-sm mt-2">
                    {user ? "Start by adding your first artist" : "Sign in to add artists"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {artists.map((artist) => (
                    <div
                      key={artist.id}
                      className="glass-dark rounded-xl p-4 hover:bg-white/10 transition-all cursor-pointer group text-center"
                    >
                      <div className="relative aspect-square mb-4 rounded-full overflow-hidden mx-auto">
                        {artist.photoUrl ? (
                          <img
                            src={artist.photoUrl || "/placeholder.svg"}
                            alt={artist.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <User className="w-16 h-16 text-white/50" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button size="icon" className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white">
                            <Play className="w-5 h-5 fill-current" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-white font-medium truncate mb-1">{artist.name}</h3>
                        {artist.genre && <p className="text-white/60 text-sm truncate">{artist.genre}</p>}
                        {artist.monthlyListeners && (
                          <p className="text-white/40 text-xs mt-1">
                            {artist.monthlyListeners.toLocaleString()} monthly listeners
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>

          <MusicPlayer currentTrack={currentTrack} />
        </div>

        <RightSidebar />
      </div>
    </div>
  )
}
