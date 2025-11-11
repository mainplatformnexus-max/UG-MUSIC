"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ref, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import Sidebar from "@/components/sidebar"
import RightSidebar from "@/components/right-sidebar"
import MusicPlayer from "@/components/music-player"
import AnimatedBackground from "@/components/animated-background"
import { Button } from "@/components/ui/button"
import { Play, Download, Share2 } from "lucide-react"

interface Song {
  id: string
  title: string
  artist: string
  artistId?: string
  albumId?: string
  duration: string
  audioUrl: string
  thumbnail?: string
  category?: string
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get("q") || ""
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTrack, setCurrentTrack] = useState<any>(null)

  useEffect(() => {
    const songsRef = ref(database, "songs")
    const unsubscribe = onValue(songsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const allSongs = Object.entries(data).map(([id, song]: [string, any]) => ({
          id,
          ...song,
        }))

        const filtered = allSongs.filter(
          (song) =>
            song.title.toLowerCase().includes(query.toLowerCase()) ||
            song.artist.toLowerCase().includes(query.toLowerCase()),
        )

        setSongs(filtered)
      } else {
        setSongs([])
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [query])

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <AnimatedBackground />

      <div className="relative z-10 flex h-full">
        <Sidebar />

        <div className="relative flex-1 flex flex-col">
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Search Results</h1>
                <p className="text-white/60">
                  {loading ? "Searching..." : `Found ${songs.length} results for "${query}"`}
                </p>
              </div>

              {!loading && songs.length > 0 && (
                <div className="glass-dark rounded-2xl overflow-hidden">
                  <div className="divide-y divide-white/5">
                    {songs.map((song, index) => (
                      <div
                        key={song.id}
                        className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors group"
                      >
                        <span className="text-white/40 text-sm w-8">{String(index + 1).padStart(2, "0")}</span>
                        <img
                          src={song.thumbnail || "/placeholder.svg"}
                          alt={song.title}
                          className="w-12 h-12 rounded object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{song.title}</p>
                          <p className="text-white/50 text-sm truncate">{song.artist}</p>
                        </div>
                        <span className="text-white/40 text-sm">{song.duration}</span>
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
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="w-9 h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!loading && songs.length === 0 && (
                <div className="glass-dark rounded-2xl p-12 text-center">
                  <p className="text-white/60">No results found for "{query}"</p>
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
