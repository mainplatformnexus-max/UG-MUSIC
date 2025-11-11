"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, push, set, onValue, remove } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Plus, Trash2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function ManageCarouselForm() {
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [backgroundImageUrl, setBackgroundImageUrl] = useState("")
  const [linkedSongId, setLinkedSongId] = useState("")
  const [uploading, setUploading] = useState(false)
  const [slides, setSlides] = useState<any[]>([])
  const [songs, setSongs] = useState<any[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const slidesRef = dbRef(database, "carousel")
    onValue(slidesRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const slidesList = Object.entries(data).map(([id, slide]: any) => ({
          id,
          ...slide,
        }))
        setSlides(slidesList)
      } else {
        setSlides([])
      }
    })

    const songsRef = dbRef(database, "songs")
    onValue(songsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const songsList = Object.entries(data).map(([id, song]: any) => ({
          id,
          ...song,
        }))
        setSongs(songsList)
      } else {
        setSongs([])
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !imageUrl) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const slidesRef = dbRef(database, "carousel")
      const newSlideRef = push(slidesRef)
      await set(newSlideRef, {
        title,
        subtitle,
        image: imageUrl,
        backgroundImage: backgroundImageUrl || null,
        linkedSongId: linkedSongId || null,
        createdAt: Date.now(),
      })

      toast({
        title: "Success",
        description: "Carousel slide added successfully",
      })

      // Reset form
      setTitle("")
      setSubtitle("")
      setImageUrl("")
      setBackgroundImageUrl("")
      setLinkedSongId("")
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Failed to add slide",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (slideId: string) => {
    if (!confirm("Are you sure you want to delete this slide?")) return

    try {
      const slideRef = dbRef(database, `carousel/${slideId}`)
      await remove(slideRef)
      toast({
        title: "Success",
        description: "Slide deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete slide",
        variant: "destructive",
      })
    }
  }

  const getSongName = (songId: string) => {
    const song = songs.find((s) => s.id === songId)
    return song ? song.title : "No song linked"
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Add Carousel Slide</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="slideTitle" className="text-white">
              Title *
            </Label>
            <Input
              id="slideTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slideSubtitle" className="text-white">
              Subtitle
            </Label>
            <Input
              id="slideSubtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slideImage" className="text-white">
              Main Image URL *
            </Label>
            <Input
              id="slideImage"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/slide.jpg"
              className="bg-white/5 border-white/20 text-white"
              required
            />
            <p className="text-xs text-white/50">Main image that appears in the carousel (small image on the right)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="backgroundImage" className="text-white">
              Background Image URL (Optional)
            </Label>
            <Input
              id="backgroundImage"
              type="url"
              value={backgroundImageUrl}
              onChange={(e) => setBackgroundImageUrl(e.target.value)}
              placeholder="https://example.com/background.jpg"
              className="bg-white/5 border-white/20 text-white"
            />
            <p className="text-xs text-white/50">Large background image that displays behind the carousel content</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedSong" className="text-white">
              Link to Song (Optional)
            </Label>
            <Select value={linkedSongId} onValueChange={setLinkedSongId}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder="Select a song to link" />
              </SelectTrigger>
              <SelectContent>
                {songs.length === 0 ? (
                  <SelectItem value="none" disabled>
                    No songs available
                  </SelectItem>
                ) : (
                  songs.map((song) => (
                    <SelectItem key={song.id} value={song.id}>
                      {song.title}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-white/50">
              Link this carousel slide to a song. When users click "Play Now", this song will play.
            </p>
          </div>

          <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {uploading ? "Adding..." : "Add Slide"}
          </Button>
        </form>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Existing Slides</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slides.map((slide) => (
            <div key={slide.id} className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
              <div className="relative">
                {slide.backgroundImage && (
                  <img
                    src={slide.backgroundImage || "/placeholder.svg"}
                    alt="Background"
                    className="w-full h-32 object-cover rounded-lg opacity-30"
                  />
                )}
                <img
                  src={slide.image || "/placeholder.svg"}
                  alt={slide.title}
                  className={`w-full h-40 object-cover rounded-lg ${slide.backgroundImage ? "absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32" : ""}`}
                />
              </div>
              <h3 className="text-white font-semibold">{slide.title}</h3>
              {slide.subtitle && <p className="text-white/70 text-sm">{slide.subtitle}</p>}
              {slide.backgroundImage && <p className="text-white/50 text-xs">Has background image</p>}
              <p className="text-white/50 text-xs">
                Linked Song: {slide.linkedSongId ? getSongName(slide.linkedSongId) : "None"}
              </p>
              <Button onClick={() => handleDelete(slide.id)} variant="destructive" size="sm" className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
