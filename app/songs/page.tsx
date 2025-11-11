"use client"

import { useState, useEffect } from "react"
import { ref, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import Sidebar from "@/components/sidebar"
import RightSidebar from "@/components/right-sidebar"
import MusicPlayer from "@/components/music-player"
import AnimatedBackground from "@/components/animated-background"
import { Button } from "@/components/ui/button"
import { Play, Download, Share2, ChevronLeft, ChevronRight, Music } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

interface Song {
  id: string
  title: string
  artist: string
  album: string
  duration: string
  audioUrl: string
  thumbnailUrl?: string
  category?: string
  plays?: number
  uploadedAt: number
}

export default function SongsPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState("all")
  const [currentTrack, setCurrentTrack] = useState<{
    title: string
    artist: string
    audioUrl: string
  } | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    const songsRef = ref(database, "songs")
    const unsubscribe = onValue(songsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const songsArray = Object.entries(data).map(([id, song]: [string, any]) => ({
          id,
          ...song,
        }))
        setSongs(songsArray.sort((a, b) => b.uploadedAt - a.uploadedAt))
        setFilteredSongs(songsArray.sort((a, b) => b.uploadedAt - a.uploadedAt))
      } else {
        setSongs([])
        setFilteredSongs([])
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (activeFilter === "all") {
      setFilteredSongs(songs)
    } else {
      setFilteredSongs(songs.filter((song) => song.category?.toLowerCase() === activeFilter))
    }
  }, [activeFilter, songs])

  const filters = ["all", "trending", "new", "popular"]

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
                <h1 className="text-4xl font-bold text-white">All Songs</h1>
                <p className="text-white/60">{filteredSongs.length} songs available</p>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap capitalize ${
                      activeFilter === filter
                        ? "bg-red-500 text-white"
                        : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {/* Songs List */}
              {loading ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <Music className="w-12 h-12 text-white/40 mx-auto mb-4 animate-pulse" />
                  <p className="text-white/60">Loading songs...</p>
                </div>
              ) : filteredSongs.length === 0 ? (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <Music className="w-12 h-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60">No songs found</p>
                  <p className="text-white/40 text-sm mt-2">
                    {user ? "Start by uploading your first song" : "Sign in to upload songs"}
                  </p>
                </div>
              ) : (
                <div className="glass-dark rounded-2xl overflow-hidden">
                  <div className="divide-y divide-white/5">
                    {filteredSongs.map((song, index) => (
                      <div
                        key={song.id}
                        className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors group"
                      >
                        <span className="text-white/40 text-sm w-8">{String(index + 1).padStart(2, "0")}</span>
                        {song.thumbnailUrl ? (
                          <img
                            src={song.thumbnailUrl || "/placeholder.svg"}
                            alt={song.title}
                            className="w-12 h-12 rounded object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Music className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{song.title}</p>
                          <p className="text-white/50 text-sm truncate">
                            {song.artist} {song.album && `• ${song.album}`}
                          </p>
                        </div>
                        <span className="text-white/40 text-sm">{song.duration || "0:00"}</span>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-9 h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                            onClick={() =>
                              setCurrentTrack({
                                title: song.title,
                                artist: song.artist,
                                audioUrl: song.audioUrl,
                              })
                            }
                          >
                            <Play className="w-4 h-4 fill-current" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-9 h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                            onClick={() => {
                              const link = document.createElement("a")
                              link.href = song.audioUrl
                              link.download = `${song.title}.mp3`
                              link.click()
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-9 h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                            onClick={() => {
                              if (navigator.share) {
                                navigator.share({
                                  title: song.title,
                                  text: `Listen to ${song.title} by ${song.artist}`,
                                  url: window.location.href,
                                })
                              }
                            }}
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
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
