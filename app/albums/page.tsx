"use client"

import { useState, useEffect } from "react"
import { ref, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import Sidebar from "@/components/sidebar"
import RightSidebar from "@/components/right-sidebar"
import MusicPlayer from "@/components/music-player"
import AnimatedBackground from "@/components/animated-background"
import { Button } from "@/components/ui/button"
import { Play, ChevronLeft, ChevronRight, Disc } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

interface Album {
  id: string
  name: string
  artist: string
  coverUrl?: string
  releaseYear?: string
  songCount?: number
  createdAt: number
}

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTrack, setCurrentTrack] = useState<{
    title: string
    artist: string
    audioUrl: string
  } | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    const albumsRef = ref(database, "albums")
    const unsubscribe = onValue(albumsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const albumsArray = Object.entries(data).map(([id, album]: [string, any]) => ({
          id,
          ...album,
        }))
        setAlbums(albumsArray.sort((a, b) => b.createdAt - a.createdAt))
      } else {
        setAlbums([])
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
                <h1 className="text-4xl font-bold text-white">Albums</h1>
                <p className="text-white/60">{albums.length} albums in your library</p>
              </div>

              {/* Albums Grid */}
              {loading ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <Disc className="w-12 h-12 text-white/40 mx-auto mb-4 animate-spin" />
                  <p className="text-white/60">Loading albums...</p>
                </div>
              ) : albums.length === 0 ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <Disc className="w-12 h-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60">No albums found</p>
                  <p className="text-white/40 text-sm mt-2">
                    {user ? "Start by creating your first album" : "Sign in to create albums"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {albums.map((album) => (
                    <div
                      key={album.id}
                      className="glass-dark rounded-xl p-4 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <div className="relative aspect-square mb-4 rounded-lg overflow-hidden">
                        {album.coverUrl ? (
                          <img
                            src={album.coverUrl || "/placeholder.svg"}
                            alt={album.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Disc className="w-16 h-16 text-white/50" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button size="icon" className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white">
                            <Play className="w-6 h-6 fill-current" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-white font-medium truncate mb-1">{album.name}</h3>
                        <p className="text-white/60 text-sm truncate">{album.artist}</p>
                        {album.releaseYear && <p className="text-white/40 text-xs mt-1">{album.releaseYear}</p>}
                        {album.songCount !== undefined && (
                          <p className="text-white/40 text-xs mt-1">{album.songCount} songs</p>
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
