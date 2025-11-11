"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ref as dbRef, push, set, onValue, remove, update } from "firebase/database"
import { database } from "@/lib/firebase"
import { Loader2, Trash2, Edit2 } from "lucide-react"
import { Card } from "@/components/ui/card"

interface VideoData {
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

export function UploadVideoForm() {
  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [duration, setDuration] = useState("")
  const [videoUrl, setVideoUrl] = useState("")
  const [thumbnailUrl, setThumbnailUrl] = useState("")
  const [category, setCategory] = useState("trending")
  const [uploading, setUploading] = useState(false)
  const [videos, setVideos] = useState<VideoData[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    const videosRef = dbRef(database, "videos")
    onValue(videosRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const videosList = Object.entries(data).map(([id, video]: any) => ({
          id,
          ...video,
        }))
        setVideos(videosList.sort((a, b) => b.uploadedAt - a.uploadedAt))
      } else {
        setVideos([])
      }
    })
  }, [])

  const handleEdit = (video: VideoData) => {
    setEditingId(video.id)
    setTitle(video.title)
    setArtist(video.artist)
    setDuration(video.duration || "")
    setVideoUrl(video.videoUrl)
    setThumbnailUrl(video.thumbnail || "")
    setCategory(video.category || "trending")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleDelete = async (videoId: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return

    try {
      const videoRef = dbRef(database, `videos/${videoId}`)
      await remove(videoRef)
      alert("Video deleted successfully!")
    } catch (error) {
      console.error("Delete error:", error)
      alert("Failed to delete video")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !artist || !videoUrl) {
      alert("Please fill in all required fields (title, artist, and video URL)")
      return
    }

    setUploading(true)

    try {
      const videoData: any = {
        title,
        artist,
        videoUrl,
        thumbnail: thumbnailUrl || "/music-video-thumbnail.png",
        duration: duration || "0:00",
        category,
        views: editingId ? undefined : 0,
        uploadedAt: editingId ? undefined : Date.now(),
      }

      if (editingId) {
        const videoRef = dbRef(database, `videos/${editingId}`)
        await update(videoRef, videoData)
        alert("Video updated successfully!")
      } else {
        const videosRef = dbRef(database, "videos")
        const newVideoRef = push(videosRef)
        await set(newVideoRef, videoData)
        alert("Video uploaded successfully!")
      }

      setTitle("")
      setArtist("")
      setDuration("")
      setVideoUrl("")
      setThumbnailUrl("")
      setCategory("trending")
      setEditingId(null)
    } catch (error) {
      console.error("Upload error:", error)
      alert("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-8">
      <Card className="glass-dark border-white/10 p-6">
        <h2 className="text-2xl font-bold text-white mb-6">{editingId ? "Edit Video" : "Upload Video"}</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="title" className="text-white">
                Video Title *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter video title"
                className="bg-white/5 border-white/10 text-white"
                required
              />
            </div>

            <div>
              <Label htmlFor="artist" className="text-white">
                Artist Name *
              </Label>
              <Input
                id="artist"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Enter artist name"
                className="bg-white/5 border-white/10 text-white"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="videoUrl" className="text-white">
                Video Streaming URL *
              </Label>
              <Input
                id="videoUrl"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://example.com/video.mp4 or YouTube/Vimeo embed URL"
                className="bg-white/5 border-white/10 text-white"
                required
              />
              <p className="text-white/40 text-xs mt-1">Enter direct video URL or streaming link</p>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="thumbnailUrl" className="text-white">
                Thumbnail Image URL (optional)
              </Label>
              <Input
                id="thumbnailUrl"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://example.com/thumbnail.jpg"
                className="bg-white/5 border-white/10 text-white"
              />
              <p className="text-white/40 text-xs mt-1">Leave empty for default placeholder</p>
            </div>

            <div>
              <Label htmlFor="duration" className="text-white">
                Duration (optional)
              </Label>
              <Input
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 3:45"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>

            <div>
              <Label htmlFor="category" className="text-white">
                Category *
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trending">Trending Videos</SelectItem>
                  <SelectItem value="new">New Videos</SelectItem>
                  <SelectItem value="top10">Top 10 This Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={uploading} className="bg-white text-black hover:bg-white/90">
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : editingId ? (
                "Update Video"
              ) : (
                "Upload Video"
              )}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null)
                  setTitle("")
                  setArtist("")
                  setDuration("")
                  setVideoUrl("")
                  setThumbnailUrl("")
                  setCategory("trending")
                }}
                className="border-white/10 text-white hover:bg-white/5"
              >
                Cancel Edit
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card className="glass-dark border-white/10 p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Uploaded Videos ({videos.length})</h2>
        {videos.length === 0 ? (
          <p className="text-white/60">No videos uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((video) => (
              <Card key={video.id} className="glass border-white/10 overflow-hidden">
                <div className="relative aspect-video">
                  <img
                    src={video.thumbnail || "/placeholder.svg?height=200&width=300"}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded text-white text-xs">
                    {video.duration}
                  </div>
                  <div className="absolute top-2 left-2 bg-red-500 px-2 py-1 rounded text-white text-xs">
                    {video.category}
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-white font-semibold line-clamp-1">{video.title}</h3>
                    <p className="text-white/60 text-sm">{video.artist}</p>
                    <p className="text-white/40 text-xs mt-1">{video.views} views</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(video)}
                      className="flex-1 border-white/10 text-white hover:bg-white/5"
                    >
                      <Edit2 className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(video.id)}
                      className="flex-1 border-red-500/20 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
