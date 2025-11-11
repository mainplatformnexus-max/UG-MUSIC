"use client"

import Sidebar from "@/components/sidebar"
import MainContent from "@/components/main-content"
import RightSidebar from "@/components/right-sidebar"
import MusicPlayer from "@/components/music-player"
import AnimatedBackground from "@/components/animated-background"
import MobileNav from "@/components/mobile-nav"
import DynamicMetadata from "@/components/dynamic-metadata"
import { useState, useEffect } from "react"
import { database } from "@/lib/firebase"
import { ref, onValue } from "firebase/database"

export default function Home() {
  const [currentTrack, setCurrentTrack] = useState<{
    title: string
    artist: string
    audioUrl: string
    originalUrl?: string
    cover?: string
  } | null>(null)

  const [playlist, setPlaylist] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [allSongs, setAllSongs] = useState<any[]>([])

  useEffect(() => {
    const songsRef = ref(database, "songs")
    const unsubscribe = onValue(songsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const songsArray = Object.entries(data).map(([id, song]: [string, any]) => ({
          id,
          ...song,
        }))
        setAllSongs(songsArray)
      }
    })

    return () => unsubscribe()
  }, [])

  const handleTrackSelect = (track: any, playlistTracks?: any[], index?: number) => {
    setCurrentTrack(track)
    if (playlistTracks && index !== undefined) {
      setPlaylist(playlistTracks)
      setCurrentIndex(index)
    } else {
      setPlaylist([track])
      setCurrentIndex(0)
    }
  }

  const handleMusicClick = () => {
    if (allSongs.length > 0) {
      const firstSong = allSongs[0]
      handleTrackSelect(firstSong, allSongs, 0)
    }
  }

  const handleNext = () => {
    if (playlist.length > 0 && currentIndex < playlist.length - 1) {
      const nextIndex = currentIndex + 1
      setCurrentIndex(nextIndex)
      setCurrentTrack(playlist[nextIndex])
    }
  }

  const handlePrevious = () => {
    if (playlist.length > 0 && currentIndex > 0) {
      const prevIndex = currentIndex - 1
      setCurrentIndex(prevIndex)
      setCurrentTrack(playlist[prevIndex])
    }
  }

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <DynamicMetadata currentTrack={currentTrack} />

      <AnimatedBackground />

      <MobileNav onMusicClick={handleMusicClick} />

      <div className="relative z-10 flex h-full pt-14 md:pt-0">
        <Sidebar onMusicClick={handleMusicClick} />

        <div className="relative flex-1 flex flex-col min-w-0">
          <MainContent onTrackSelect={handleTrackSelect} />

          <MusicPlayer
            currentTrack={currentTrack}
            onNext={handleNext}
            onPrevious={handlePrevious}
            hasNext={currentIndex < playlist.length - 1}
            hasPrevious={currentIndex > 0}
          />
        </div>

        <RightSidebar />
      </div>
    </div>
  )
}
