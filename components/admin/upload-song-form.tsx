"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, push, set, onValue, remove, update } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Upload, Edit, Trash2 } from "lucide-react"

export function UploadSongForm() {
  const [title, setTitle] = useState("")
  const [artistId, setArtistId] = useState("")
  const [albumId, setAlbumId] = useState("")
  const [duration, setDuration] = useState("")
  const [tags, setTags] = useState("")
  const [category, setCategory] = useState("")
  const [audioUrl, setAudioUrl] = useState("")
  const [thumbnailUrl, setThumbnailUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [artists, setArtists] = useState<any[]>([])
  const [albums, setAlbums] = useState<any[]>([])
  const [songs, setSongs] = useState<any[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const artistsRef = dbRef(database, "artists")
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

    const albumsRef = dbRef(database, "albums")
    onValue(albumsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const albumsList = Object.entries(data).map(([id, album]: any) => ({
          id,
          ...album,
        }))
        setAlbums(albumsList)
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

  const handleEdit = (song: any) => {
    setEditingId(song.id)
    setTitle(song.title)
    setArtistId(song.artistId)
    setAlbumId(song.albumId || "")
    setDuration(song.duration)
    setTags(song.tags?.join(", ") || "")
    setCategory(song.category || "")
    setAudioUrl(song.audioUrl)
    setThumbnailUrl(song.thumbnail)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setTitle("")
    setArtistId("")
    setAlbumId("")
    setDuration("")
    setTags("")
    setCategory("")
    setAudioUrl("")
    setThumbnailUrl("")
  }

  const handleDelete = async (songId: string) => {
    if (!confirm("Are you sure you want to delete this song?")) return

    try {
      const songRef = dbRef(database, `songs/${songId}`)
      await remove(songRef)
      toast({
        title: "Success",
        description: "Song deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete song",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !artistId || !audioUrl || !thumbnailUrl) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const tagsList = tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)

      for (const tagName of tagsList) {
        const tagsRef = dbRef(database, "tags")
        const existingTagsSnapshot = await onValue(tagsRef, () => {})
        const existingTags = existingTagsSnapshot || {}
        const tagExists = Object.values(existingTags).some(
          (tag: any) => tag.name?.toLowerCase() === tagName.toLowerCase(),
        )

        if (!tagExists) {
          const newTagRef = push(tagsRef)
          await set(newTagRef, {
            name: tagName,
            icon: "🎵",
            createdAt: Date.now(),
          })
        }
      }

      const songData = {
        title,
        artistId,
        albumId: albumId || null,
        duration,
        tags: tagsList,
        category,
        audioUrl,
        thumbnail: thumbnailUrl,
        updatedAt: Date.now(),
      }

      if (editingId) {
        const songRef = dbRef(database, `songs/${editingId}`)
        await update(songRef, songData)
        toast({
          title: "Success",
          description: "Song updated successfully",
        })
        setEditingId(null)
      } else {
        const songsRef = dbRef(database, "songs")
        const newSongRef = push(songsRef)
        await set(newSongRef, {
          ...songData,
          createdAt: Date.now(),
        })
        toast({
          title: "Success",
          description: "Song uploaded successfully",
        })
      }

      setTitle("")
      setArtistId("")
      setAlbumId("")
      setDuration("")
      setTags("")
      setCategory("")
      setAudioUrl("")
      setThumbnailUrl("")
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: editingId ? "Failed to update song" : "Failed to upload song",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const getArtistName = (artistId: string) => {
    const artist = artists.find((a) => a.id === artistId)
    return artist ? artist.name : "Unknown Artist"
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">{editingId ? "Edit Song" : "Upload New Song"}</h2>
          {editingId && (
            <Button onClick={handleCancelEdit} variant="outline" size="sm">
              Cancel Edit
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-white">
                Song Title *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="artist" className="text-white">
                Artist *
              </Label>
              <Select value={artistId} onValueChange={setArtistId}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white">
                  <SelectValue placeholder="Select artist" />
                </SelectTrigger>
                <SelectContent>
                  {artists.map((artist) => (
                    <SelectItem key={artist.id} value={artist.id}>
                      {artist.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="album" className="text-white">
                Album (Optional)
              </Label>
              <Select value={albumId} onValueChange={setAlbumId}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white">
                  <SelectValue placeholder="Select album" />
                </SelectTrigger>
                <SelectContent>
                  {albums.map((album) => (
                    <SelectItem key={album.id} value={album.id}>
                      {album.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration" className="text-white">
                Duration (e.g., 3:45)
              </Label>
              <Input
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="3:45"
                className="bg-white/5 border-white/20 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-white">
                Category
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trending">Trending Songs</SelectItem>
                  <SelectItem value="new">New Songs</SelectItem>
                  <SelectItem value="top10">Top 10 This Week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags" className="text-white">
                Tags (comma separated)
              </Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="pop, rock, indie"
                className="bg-white/5 border-white/20 text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="audio" className="text-white">
              Audio URL *
            </Label>
            <Input
              id="audio"
              type="url"
              value={audioUrl}
              onChange={(e) => setAudioUrl(e.target.value)}
              placeholder="https://example.com/song.mp3"
              className="bg-white/5 border-white/20 text-white"
              required
            />
            <p className="text-xs text-white/50">Paste the direct link to the audio file</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnail" className="text-white">
              Thumbnail Image URL *
            </Label>
            <Input
              id="thumbnail"
              type="url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://example.com/thumbnail.jpg"
              className="bg-white/5 border-white/20 text-white"
              required
            />
            <p className="text-xs text-white/50">Paste the direct link to the thumbnail image</p>
          </div>

          <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? (editingId ? "Updating..." : "Uploading...") : editingId ? "Update Song" : "Upload Song"}
          </Button>
        </form>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Existing Songs</h2>

        <div className="space-y-3">
          {songs.length === 0 ? (
            <p className="text-white/50 text-center py-8">No songs uploaded yet</p>
          ) : (
            songs.map((song) => (
              <div
                key={song.id}
                className="bg-white/5 border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <img
                    src={song.thumbnail || "/placeholder.svg"}
                    alt={song.title}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-white font-semibold truncate">{song.title}</h3>
                    <p className="text-white/70 text-sm truncate">{getArtistName(song.artistId)}</p>
                    <p className="text-white/50 text-xs">
                      {song.duration} {song.category && `• ${song.category}`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button onClick={() => handleEdit(song)} variant="outline" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => handleDelete(song.id)} variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
