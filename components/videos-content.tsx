"use client"

import { ChevronLeft, ChevronRight, Play, Download, Share2, Eye, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { ref, onValue, push, set } from "firebase/database"
import { database } from "@/lib/firebase"
import HLSVideoPlayer from "./hls-video-player"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/contexts/auth-context"

interface Video {
  id: string
  title: string
  artist: string
  thumbnail: string
  videoUrl: string
  views: number
  duration: string
  category: string
  uploadedAt: number
}

interface CarouselSlide {
  id: string
  title: string
  subtitle?: string
  image: string
  linkedSongId?: string
  backgroundImage?: string
}

export default function VideosContent() {
  const [videos, setVideos] = useState<Video[]>([])
  const [carouselSlides, setCarouselSlides] = useState<CarouselSlide[]>([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [activeCategory, setActiveCategory] = useState("trending")
  const [loading, setLoading] = useState(true)
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const { toast } = useToast()
  const { user } = useAuth()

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
    const videosRef = ref(database, "videos")
    onValue(videosRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const videosList = Object.entries(data).map(([id, video]: any) => ({
          id,
          ...video,
        }))
        setVideos(videosList.sort((a, b) => b.uploadedAt - a.uploadedAt))
      }
    })
  }, [])

  const getCurrentVideos = () => {
    return videos.filter((video) => video.category === activeCategory)
  }

  const displaySlides = carouselSlides

  useEffect(() => {
    if (displaySlides.length === 0) return

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % displaySlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [displaySlides.length])

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`
    return views.toString()
  }

  const saveToRecentlyPlayed = async (video: Video) => {
    if (!user) return

    try {
      const recentRef = ref(database, "recentlyPlayed")
      const newRecentRef = push(recentRef)
      await set(newRecentRef, {
        title: video.title,
        artist: video.artist,
        cover: video.thumbnail || "/placeholder.svg",
        playedAt: Date.now(),
        type: "video", // Distinguish video from song
      })
      console.log("[v0] Video saved to recently played:", video.title)
    } catch (error) {
      console.error("[v0] Error saving video to recently played:", error)
    }
  }

  const handleVideoClick = (videoId: string) => {
    const isExpanding = expandedVideoId !== videoId
    setExpandedVideoId(expandedVideoId === videoId ? null : videoId)

    if (isExpanding) {
      const video = videos.find((v) => v.id === videoId)
      if (video) {
        saveToRecentlyPlayed(video)
      }
    }
  }

  const closeFullscreen = () => {
    setIsFullscreen(false)
    setSelectedVideo(null)
  }

  const handleShare = async (video: Video) => {
    const shareData = {
      title: video.title,
      text: `Watch ${video.title} by ${video.artist}`,
      url: typeof window !== "undefined" ? window.location.href : "",
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        toast({
          title: "Shared successfully",
          description: "Video shared!",
        })
      } else {
        // Fallback: Copy link to clipboard
        await navigator.clipboard.writeText(shareData.url)
        toast({
          title: "Link copied",
          description: "Video link copied to clipboard!",
        })
      }
    } catch (error) {
      console.error("Error sharing:", error)
    }
  }

  const handleDownload = async (video: Video) => {
    try {
      const link = document.createElement("a")
      link.href = video.videoUrl
      link.download = `${video.title}.mp4`
      link.target = "_blank"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Download started",
        description: "Your video download has started.",
      })
    } catch (error) {
      console.error("Error downloading:", error)
      toast({
        title: "Download failed",
        description: "Could not download the video.",
        variant: "destructive",
      })
    }
  }

  return (
    <main className="flex-1 overflow-y-auto min-w-0">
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
            <div className="glass-dark rounded-2xl p-6 h-[240px] flex items-center justify-center">
              <p className="text-white/60">Loading carousel...</p>
            </div>
          ) : displaySlides.length === 0 ? (
            <div className="glass-dark rounded-2xl p-6 h-[240px] flex items-center justify-center">
              <p className="text-white/60">No carousel slides yet. Admin can add slides from the admin panel.</p>
            </div>
          ) : (
            <div className="glass-dark rounded-2xl p-6 relative overflow-hidden h-[240px]">
              {displaySlides[currentSlide]?.backgroundImage && (
                <div
                  className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
                  style={{ backgroundImage: `url(${displaySlides[currentSlide].backgroundImage})` }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 transition-all duration-1000" />

              <div className="relative z-10 flex items-center justify-between h-full">
                <div className="flex-1 space-y-3 max-w-lg">
                  <div>
                    <p className="text-white/60 text-xs mb-1 uppercase tracking-wider">
                      {displaySlides[currentSlide]?.subtitle || "Featured"}
                    </p>
                    <h2 className="text-3xl font-bold text-white mb-2 text-balance leading-tight">
                      {displaySlides[currentSlide]?.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button className="bg-red-500 hover:bg-red-600 text-white h-9 px-5 rounded-full text-sm">
                      <Play className="w-4 h-4 mr-2 fill-current" />
                      Play Now
                    </Button>
                  </div>
                </div>

                <div className="relative w-40 h-40 flex-shrink-0">
                  <img
                    src={displaySlides[currentSlide]?.image || "/placeholder.svg"}
                    alt={displaySlides[currentSlide]?.title}
                    className="w-full h-full object-cover rounded-xl shadow-2xl transition-all duration-700"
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
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            <button
              onClick={() => setActiveCategory("trending")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeCategory === "trending"
                  ? "bg-red-500 text-white"
                  : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              Trending Videos
            </button>
            <button
              onClick={() => setActiveCategory("new")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeCategory === "new"
                  ? "bg-red-500 text-white"
                  : "glass-dark text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              New Videos
            </button>
            <button
              onClick={() => setActiveCategory("top10")}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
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
          <div className="glass-dark rounded-2xl overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-white/60">Loading videos...</div>
            ) : getCurrentVideos().length === 0 ? (
              <div className="p-8 text-center text-white/60">
                No videos in this category yet. Admin can add videos from the admin panel.
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {getCurrentVideos().map((video, index) => (
                  <div key={video.id}>
                    <div className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors group">
                      <span className="hidden md:block text-white/40 text-sm w-8">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div
                        className="relative w-24 h-14 md:w-20 md:h-12 rounded overflow-hidden cursor-pointer flex-shrink-0"
                        onClick={() => handleVideoClick(video.id)}
                      >
                        <img
                          src={video.thumbnail || "/placeholder.svg"}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="w-5 h-5 text-white fill-current" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate text-sm md:text-base">{video.title}</p>
                        <p className="text-white/50 text-xs md:text-sm truncate">{video.artist}</p>
                      </div>
                      <span className="hidden md:block text-white/40 text-sm">{video.duration}</span>
                      <div className="hidden md:flex items-center gap-2 text-white/40 text-sm">
                        <Eye className="w-4 h-4" />
                        <span>{formatViews(video.views)}</span>
                      </div>
                      <div className="flex items-center gap-1 md:gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                          onClick={() => handleVideoClick(video.id)}
                        >
                          {expandedVideoId === video.id ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                          onClick={() => handleDownload(video)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="w-8 h-8 md:w-9 md:h-9 text-white/60 hover:text-white hover:bg-white/10 rounded-full"
                          onClick={() => handleShare(video)}
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {expandedVideoId === video.id && (
                      <div className="p-4 md:p-6 bg-black/30 space-y-4 animate-in slide-in-from-top duration-300">
                        <div className="aspect-video bg-black rounded-lg overflow-hidden">
                          <HLSVideoPlayer
                            src={video.videoUrl}
                            poster={video.thumbnail}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-base md:text-lg font-semibold text-white">{video.title}</h3>
                            <p className="text-white/60 text-sm">{video.artist}</p>
                          </div>
                          <div className="flex items-center gap-3 md:gap-4 text-white/40 text-xs md:text-sm">
                            <span className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              {formatViews(video.views)} views
                            </span>
                            <span>{video.duration}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
