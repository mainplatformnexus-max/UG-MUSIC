"use client"

import { Heart, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Volume2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { useState, useRef, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { ref as dbRef, push, set } from "firebase/database"
import { database } from "@/lib/firebase"

interface MusicPlayerProps {
  currentTrack?: {
    title: string
    artist: string
    audioUrl: string
    duration?: number
    originalUrl?: string
    cover?: string
  } | null
  onNext?: () => void
  onPrevious?: () => void
  hasNext?: boolean
  hasPrevious?: boolean
}

export default function MusicPlayer({ currentTrack, onNext, onPrevious, hasNext, hasPrevious }: MusicPlayerProps) {
  const [progress, setProgress] = useState([0])
  const [volume, setVolume] = useState([70])
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isRepeat, setIsRepeat] = useState(false)
  const [isShuffle, setIsShuffle] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const hlsRef = useRef<any>(null)
  const { user } = useAuth()

  const saveToRecentlyPlayed = async (track: any) => {
    if (!user) return

    try {
      const recentRef = dbRef(database, "recentlyPlayed")
      const newRecentRef = push(recentRef)
      await set(newRecentRef, {
        title: track.title,
        artist: track.artist,
        cover: track.cover || "/placeholder.svg",
        playedAt: Date.now(),
      })
    } catch (error) {
      console.error("Error saving to recently played:", error)
    }
  }

  useEffect(() => {
    const setupAudio = async () => {
      if (!audioRef.current || !currentTrack?.audioUrl) return

      const audio = audioRef.current
      const audioUrl = currentTrack.audioUrl

      // Clean up previous HLS instance
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }

      // Reset playback state
      setProgress([0])
      setCurrentTime(0)

      // Check if it's an HLS stream (.m3u8)
      const isHLS = audioUrl.includes(".m3u8") || audioUrl.includes("manifest")

      if (isHLS) {
        // Check if HLS is supported natively (Safari, iOS)
        if (audio.canPlayType("application/vnd.apple.mpegurl")) {
          audio.src = audioUrl
          audio.load()
        } else {
          // Use HLS.js for other browsers
          try {
            const Hls = (await import("hls.js")).default

            if (Hls.isSupported()) {
              const hls = new Hls({
                enableWorker: true,
                lowLatencyMode: false,
                maxBufferLength: 30,
              })

              hlsRef.current = hls

              hls.loadSource(audioUrl)
              hls.attachMedia(audio)

              hls.on(Hls.Events.MANIFEST_PARSED, () => {
                console.log("[v0] HLS audio manifest loaded")
              })

              hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                  switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                      console.error("[v0] HLS network error, recovering...")
                      hls.startLoad()
                      break
                    case Hls.ErrorTypes.MEDIA_ERROR:
                      console.error("[v0] HLS media error, recovering...")
                      hls.recoverMediaError()
                      break
                    default:
                      console.error("[v0] Fatal HLS error:", data)
                      hls.destroy()
                      break
                  }
                }
              })
            } else {
              console.error("[v0] HLS not supported, falling back to native")
              audio.src = audioUrl
              audio.load()
            }
          } catch (error) {
            console.error("[v0] Error loading HLS.js:", error)
            audio.src = audioUrl
            audio.load()
          }
        }
      } else {
        // Regular audio file (MP3, WAV, etc.)
        audio.src = audioUrl
        audio.load()
      }

      // Auto-play
      try {
        await audio.play()
        setIsPlaying(true)
        if (currentTrack) {
          saveToRecentlyPlayed(currentTrack)
        }
      } catch (err) {
        console.error("Auto-play error:", err)
        setIsPlaying(false)
      }
    }

    setupAudio()

    // Cleanup on unmount
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [currentTrack])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume[0] / 100
    }
  }, [volume])

  const togglePlay = () => {
    if (audioRef.current && currentTrack?.audioUrl) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play().catch((err) => console.error("Play error:", err))
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleTimeUpdate = () => {
    if (audioRef.current && !isNaN(audioRef.current.duration)) {
      setCurrentTime(audioRef.current.currentTime)
      const progressPercent = (audioRef.current.currentTime / audioRef.current.duration) * 100
      setProgress([progressPercent])
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleProgressChange = (value: number[]) => {
    if (audioRef.current && !isNaN(audioRef.current.duration)) {
      const newTime = (value[0] / 100) * audioRef.current.duration
      audioRef.current.currentTime = newTime
      setProgress(value)
      setCurrentTime(newTime)
    }
  }

  const handleEnded = () => {
    if (isRepeat && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play()
    } else if (hasNext && onNext) {
      onNext()
    } else {
      setIsPlaying(false)
    }
  }

  const handleDownload = async () => {
    if (!user) {
      alert("Please sign in to download music")
      return
    }

    if (currentTrack?.audioUrl && currentTrack?.title) {
      try {
        const response = await fetch(currentTrack.audioUrl)
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `${currentTrack.title}.mp3`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } catch (error) {
        console.error("Download error:", error)
        alert("Download failed. Please try again.")
      }
    }
  }

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00"
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  return (
    <div className="relative mt-auto z-20 glass-dark border-t border-white/10 backdrop-blur-xl">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />
      <div className="px-3 md:px-6 py-3 md:py-4">
        {/* Progress Bar */}
        <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
          <span className="text-[10px] md:text-xs text-white/60">{formatTime(currentTime)}</span>
          <Slider value={progress} onValueChange={handleProgressChange} max={100} step={0.1} className="flex-1" />
          <span className="text-[10px] md:text-xs text-white/60">{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Now Playing */}
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            {currentTrack?.cover ? (
              <img
                src={currentTrack.cover || "/placeholder.svg"}
                alt={currentTrack.title}
                className="w-10 h-10 md:w-14 md:h-14 rounded-lg object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex-shrink-0"></div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-white font-medium truncate text-xs md:text-sm">
                {currentTrack?.title || "No track playing"}
              </p>
              <p className="text-white/50 text-[10px] md:text-sm truncate">
                {currentTrack?.artist || "Select a track"}
              </p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="w-7 h-7 md:w-8 md:h-8 text-white/60 hover:text-white flex-shrink-0 hidden sm:flex"
            >
              <Heart className="w-3 md:w-4 h-3 md:h-4" />
            </Button>
          </div>

          {/* Center: Playback Controls */}
          <div className="flex items-center gap-1 md:gap-2">
            <Button
              size="icon"
              variant="ghost"
              className={`w-7 h-7 md:w-8 md:h-8 hidden sm:flex ${isShuffle ? "text-red-500" : "text-white/60"} hover:text-white`}
              onClick={() => setIsShuffle(!isShuffle)}
            >
              <Shuffle className="w-3 md:w-4 h-3 md:h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="w-7 h-7 md:w-8 md:h-8 text-white/60 hover:text-white disabled:opacity-30"
              onClick={onPrevious}
              disabled={!hasPrevious}
            >
              <SkipBack className="w-3 md:w-4 h-3 md:h-4 fill-current" />
            </Button>
            <Button
              size="icon"
              className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white text-black hover:bg-white/90 disabled:opacity-50"
              onClick={togglePlay}
              disabled={!currentTrack?.audioUrl}
            >
              {isPlaying ? (
                <Pause className="w-4 md:w-5 h-4 md:h-5 fill-current" />
              ) : (
                <Play className="w-4 md:w-5 h-4 md:h-5 fill-current" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="w-7 h-7 md:w-8 md:h-8 text-white/60 hover:text-white disabled:opacity-30"
              onClick={onNext}
              disabled={!hasNext}
            >
              <SkipForward className="w-3 md:w-4 h-3 md:h-4 fill-current" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className={`w-7 h-7 md:w-8 md:h-8 hidden sm:flex ${isRepeat ? "text-red-500" : "text-white/60"} hover:text-white`}
              onClick={() => setIsRepeat(!isRepeat)}
            >
              <Repeat className="w-3 md:w-4 h-3 md:h-4" />
            </Button>
          </div>

          {/* Right: Volume & Download - Hidden on mobile */}
          <div className="hidden md:flex items-center gap-3 flex-1 justify-end">
            <Volume2 className="w-4 h-4 text-white/60" />
            <Slider value={volume} onValueChange={setVolume} max={100} step={1} className="w-24" />
            <Button
              size="icon"
              variant="ghost"
              className={`w-8 h-8 ${user ? "text-white/60 hover:text-white" : "text-white/30 cursor-not-allowed"}`}
              onClick={handleDownload}
              disabled={!currentTrack?.audioUrl || !user}
              title={!user ? "Sign in to download" : "Download"}
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
