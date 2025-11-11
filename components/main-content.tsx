"use client"

import { ChevronLeft, ChevronRight, Play, Download, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { ref, onValue, push, set } from "firebase/database"
import { database } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"

interface SavedTrack {
  id: string
  title: string
  artist: string
  audioUrl: string
  originalUrl: string
  thumbnail?: string
  duration?: string
  addedAt: number
  userId: string
}

interface MainContentProps {
  onTrackSelect: (
    track: {
      title: string
      artist: string
      audioUrl: string
      originalUrl: string
      cover?: string
    },
    playlist?: any[],
    index?: number,
  ) => void
}

export default function MainContent({ onTrackSelect }: MainContentProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [savedTracks, setSavedTracks] = useState<SavedTrack[]>([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [activeCategory, setActiveCategory] = useState("trending")

  const [carouselSlides, setCarouselSlides] = useState<any[]>([])
  const [songs, setSongs] = useState<any[]>([])
  const [artists, setArtists] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const carouselRef = ref(database, "carousel")
    onValue(carouselRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const slides = Object.entries(data).map(([id, slide]: any) => ({
          id,
          ...slide,
        }))
        setCarouselSlides(slides)
      }
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    const songsRef = ref(database, "songs")
    onValue(songsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const songsList = Object.entries(data).map(([id, song]: any) => ({
          id,
          ...song,
        }))
        setSongs(songsList)
      }
    })

    const artistsRef = ref(database, "artists")
    onValue(artistsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const artistsList = Object.entries(data).map(([id, artist]: any) => ({
          id,
          ...artist,
        }))
        setArtists(artistsList)
      }
    })
  }, [])

  const getCurrentSongs = () => {
    return songs.filter((song) => song.category === activeCategory)
  }

  const getArtistName = (artistId: string) => {
    const artist = artists.find((a) => a.id === artistId)
    return artist?.name || "Unknown Artist"
  }

  const displaySlides = carouselSlides

  useEffect(() => {
    if (displaySlides.length === 0) return

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % displaySlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [displaySlides.length])

  useEffect(() => {
    if (!user) {
      setSavedTracks([])
      return
    }

    const tracksRef = ref(database, `users/${user.uid}/tracks`)
    const unsubscribe = onValue(tracksRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const tracks = Object.entries(data).map(([id, track]: [string, any]) => ({
          id,
          ...track,
        }))
        setSavedTracks(tracks.sort((a, b) => b.addedAt - a.addedAt))
      } else {
        setSavedTracks([])
      }
    })

    return () => unsubscribe()
  }, [user])

  const saveToRecentlyPlayed = async (song: any, artistName: string) => {
    if (!user) return

    try {
      const recentRef = ref(database, "recentlyPlayed")
      const newRecentRef = push(recentRef)
      await set(newRecentRef, {
        title: song.title,
        artist: artistName,
        cover: song.thumbnail || "/placeholder.svg",
        playedAt: Date.now(),
        type: "song",
      })
      console.log("[v0] Song saved to recently played:", song.title)
    } catch (error) {
      console.error("[v0] Error saving song to recently played:", error)
    }
  }

  const handleCarouselPlayNow = () => {
    const currentSlideData = carouselSlides[currentSlide]
    if (currentSlideData?.linkedSongId) {
      const linkedSong = songs.find((song) => song.id === currentSlideData.linkedSongId)
      if (linkedSong) {
        const allSongsPlaylist = songs.map((song) => ({
          title: song.title,
          artist: getArtistName(song.artistId),
          audioUrl: song.audioUrl,
          originalUrl: song.audioUrl,
          cover: song.thumbnail,
        }))
        const songIndex = songs.findIndex((s) => s.id === linkedSong.id)
        const artistName = getArtistName(linkedSong.artistId)
        saveToRecentlyPlayed(linkedSong, artistName)
        onTrackSelect(
          {
            title: linkedSong.title,
            artist: artistName,
            audioUrl: linkedSong.audioUrl,
            originalUrl: linkedSong.audioUrl,
            cover: linkedSong.thumbnail,
          },
          allSongsPlaylist,
          songIndex,
        )
      } else {
        alert("Linked song not found")
      }
    } else {
      alert("No song linked to this slide")
    }
  }

  const handleDownloadSong = async (song: any, artistName: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to download songs",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(song.audioUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${song.title} - ${artistName}.mp3`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: "Download started",
        description: `Downloading ${song.title}`,
      })
    } catch (error) {
      console.error("Download error:", error)
      toast({
        title: "Download failed",
        description: "Please try again later",
        variant: "destructive",
      })
    }
  }

  const handleShareSong = async (song: any, artistName: string) => {
    const shareData = {
      title: song.title,
      text: `Check out ${song.title} by ${artistName}`,
      url: song.audioUrl,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        toast({
          title: "Shared successfully",
        })
      } else {
        await navigator.clipboard.writeText(song.audioUrl)
        toast({
          title: "Link copied",
          description: "Song link copied to clipboard",
        })
      }
    } catch (error) {
      console.error("Share error:", error)
    }
  }

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="p-3 md:p-6 space-y-4 md:space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full glass text-white hover:bg-white/10">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full glass text-white hover:bg-white/10">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <section className="relative">
          {loading ? (
            <div className="glass-dark rounded-xl md:rounded-2xl p-4 md:p-6 h-[180px] md:h-[240px] flex items-center justify-center">
              <p className="text-white/60 text-sm">Loading carousel...</p>
            </div>
          ) : displaySlides.length === 0 ? (
            <div className="glass-dark rounded-xl md:rounded-2xl p-4 md:p-6 h-[180px] md:h-[240px] flex items-center justify-center">
              <p className="text-white/60 text-sm text-center">
                No carousel slides yet. Admin can add slides from the admin panel.
              </p>
            </div>
          ) : (
            <div className="glass-dark rounded-xl md:rounded-2xl p-4 md:p-6 relative overflow-hidden h-[180px] md:h-[240px]">
              {displaySlides[currentSlide]?.backgroundImage && (
                <div
                  className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
                  style={{ backgroundImage: `url(${displaySlides[currentSlide].backgroundImage})` }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 transition-all duration-1000" />

              <div className="relative z-10 flex items-center justify-between h-full">
                <div className="flex-1 space-y-2 md:space-y-3 max-w-[55%] md:max-w-lg">
                  <div>
                    <p className="text-white/60 text-[10px] md:text-xs mb-1 uppercase tracking-wider">
                      {displaySlides[currentSlide]?.subtitle || "Featured"}
                    </p>
                    <h2 className="text-xl md:text-3xl font-bold text-white mb-1 md:mb-2 text-balance leading-tight">
                      {displaySlides[currentSlide]?.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 md:gap-3">
                    <Button
                      className="bg-red-500 hover:bg-red-600 text-white h-8 md:h-9 px-3 md:px-5 rounded-full text-xs md:text-sm"
                      onClick={handleCarouselPlayNow}
                    >
                      <Play className="w-3 md:w-4 h-3 md:h-4 mr-1 md:mr-2 fill-current" />
                      Play Now
                    </Button>
                  </div>
                </div>

                <div className="relative w-28 h-28 md:w-40 md:h-40 flex-shrink-0">
                  <img
                    src={displaySlides[currentSlide]?.image || "/placeholder.svg"}
                    alt={displaySlides[currentSlide]?.title}
                    className="w-full h-full object-cover rounded-lg md:rounded-xl shadow-2xl transition-all duration-700"
                  />
                </div>
              </div>

              <div className="absolute bottom-4 left-6 flex gap-2 z-20">
                {displaySlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      index === currentSlide ? "w-8 bg-white" : "w-6 bg-white/30"
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={() => setCurrentSlide((prev) => (prev - 1 + displaySlides.length) % displaySlides.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full glass hover:bg-white/20 flex items-center justify-center text-white z-20 transition-all"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % displaySlides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full glass hover:bg-white/20 flex items-center justify-center text-white z-20 transition-all"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 md:gap-3 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setActiveCategory("trending")}
              className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                activeCategory === "trending"
                  ? "bg-red-500 text-white"
                  : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              Trending Songs
            </button>
            <button
              onClick={() => setActiveCategory("new")}
              className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                activeCategory === "new"
                  ? "bg-red-500 text-white"
                  : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              New Songs
            </button>
            <button
              onClick={() => setActiveCategory("top10")}
              className={`px-4 md:px-6 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                activeCategory === "top10"
                  ? "bg-red-500 text-white"
                  : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              Top 10 This Week
            </button>
          </div>
        </section>

        <section>
          <div className="glass-dark rounded-xl md:rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-6 md:p-8 text-center text-white/60 text-sm">Loading songs...</div>
            ) : getCurrentSongs().length === 0 ? (
              <div className="p-6 md:p-8 text-center text-white/60 text-sm">
                No songs in this category yet. Admin can add songs from the admin panel.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {getCurrentSongs().map((song, index) => {
                  const categoryPlaylist = getCurrentSongs().map((s) => ({
                    title: s.title,
                    artist: getArtistName(s.artistId),
                    audioUrl: s.audioUrl,
                    originalUrl: s.audioUrl,
                    cover: s.thumbnail,
                  }))

                  return (
                    <div
                      key={song.id}
                      className="flex items-center gap-2 md:gap-4 p-3 md:p-4 hover:bg-white/5 transition-colors group"
                    >
                      <span className="text-white/40 text-xs md:text-sm w-6 md:w-8">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <img
                        src={song.thumbnail || "/placeholder.svg"}
                        alt={song.title}
                        className="w-10 h-10 md:w-12 md:h-12 rounded object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate text-sm md:text-base">{song.title}</p>
                        <p className="text-white/50 text-xs md:text-sm truncate">{getArtistName(song.artistId)}</p>
                      </div>
                      <span className="text-white/40 text-xs md:text-sm hidden sm:block">{song.duration}</span>
                      <div className="flex items-center gap-1 md:gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                          onClick={() => {
                            saveToRecentlyPlayed(song, getArtistName(song.artistId))
                            onTrackSelect(
                              {
                                title: song.title,
                                artist: getArtistName(song.artistId),
                                audioUrl: song.audioUrl,
                                originalUrl: song.audioUrl,
                                cover: song.thumbnail,
                              },
                              categoryPlaylist,
                              index,
                            )
                          }}
                        >
                          <Play className="w-3 md:w-4 h-3 md:h-4 fill-current" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full hidden sm:flex"
                          onClick={() => handleDownloadSong(song, getArtistName(song.artistId))}
                        >
                          <Download className="w-3 md:w-4 h-3 md:h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full hidden sm:flex"
                          onClick={() => handleShareSong(song, getArtistName(song.artistId))}
                        >
                          <Share2 className="w-3 md:w-4 h-3 md:h-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {user && savedTracks.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">My Library</h2>
              <span className="text-white/60 text-sm">{savedTracks.length} tracks</span>
            </div>

            <div className="glass-dark rounded-xl md:rounded-2xl overflow-hidden">
              <div className="divide-y divide-white/5">
                {savedTracks.map((track, index) => (
                  <div
                    key={track.id}
                    className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors group cursor-pointer"
                    onClick={() => onTrackSelect(track, savedTracks, index)}
                  >
                    <span className="text-white/40 text-sm w-8">{String(index + 1).padStart(2, "0")}</span>
                    {track.thumbnail ? (
                      <img
                        src={track.thumbnail || "/placeholder.svg"}
                        alt={track.title}
                        className="w-12 h-12 rounded object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded bg-gradient-to-br from-purple-500 to-pink-500"></div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{track.title}</p>
                      <p className="text-white/50 text-sm truncate">{track.artist}</p>
                    </div>
                    {track.duration && <span className="text-white/40 text-sm">{track.duration}</span>}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-8 h-8 text-white/40 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation()
                        onTrackSelect(track, savedTracks, index)
                      }}
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
