"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, push, set, onValue, remove } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Plus, Trash2 } from "lucide-react"

export function ManageAlbumsForm() {
  const [title, setTitle] = useState("")
  const [artistId, setArtistId] = useState("")
  const [year, setYear] = useState("")
  const [coverUrl, setCoverUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [albums, setAlbums] = useState<any[]>([])
  const [artists, setArtists] = useState<any[]>([])
  const { toast } = useToast()

  useEffect(() => {
    // Fetch artists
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

    // Fetch albums
    const albumsRef = dbRef(database, "albums")
    onValue(albumsRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const albumsList = Object.entries(data).map(([id, album]: any) => ({
          id,
          ...album,
        }))
        setAlbums(albumsList)
      } else {
        setAlbums([])
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !artistId || !coverUrl) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const albumsRef = dbRef(database, "albums")
      const newAlbumRef = push(albumsRef)
      await set(newAlbumRef, {
        title,
        artistId,
        year,
        cover: coverUrl,
        createdAt: Date.now(),
      })

      toast({
        title: "Success",
        description: "Album added successfully",
      })

      // Reset form
      setTitle("")
      setArtistId("")
      setYear("")
      setCoverUrl("")
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Failed to add album",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (albumId: string) => {
    if (!confirm("Are you sure you want to delete this album?")) return

    try {
      const albumRef = dbRef(database, `albums/${albumId}`)
      await remove(albumRef)
      toast({
        title: "Success",
        description: "Album deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete album",
        variant: "destructive",
      })
    }
  }

  const getArtistName = (artistId: string) => {
    const artist = artists.find((a) => a.id === artistId)
    return artist?.name || "Unknown Artist"
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Add New Album</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="albumTitle" className="text-white">
              Album Title *
            </Label>
            <Input
              id="albumTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="albumArtist" className="text-white">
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
            <Label htmlFor="albumYear" className="text-white">
              Year
            </Label>
            <Input
              id="albumYear"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2024"
              className="bg-white/5 border-white/20 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="albumCover" className="text-white">
              Album Cover URL *
            </Label>
            <Input
              id="albumCover"
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://example.com/album-cover.jpg"
              className="bg-white/5 border-white/20 text-white"
              required
            />
            <p className="text-xs text-white/50">Paste the direct link to the album cover image</p>
          </div>

          <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {uploading ? "Adding..." : "Add Album"}
          </Button>
        </form>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Existing Albums</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {albums.map((album) => (
            <div key={album.id} className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
              <img
                src={album.cover || "/placeholder.svg"}
                alt={album.title}
                className="w-full h-32 object-cover rounded-lg"
              />
              <h3 className="text-white font-semibold">{album.title}</h3>
              <p className="text-white/70 text-sm">{getArtistName(album.artistId)}</p>
              {album.year && <p className="text-white/50 text-xs">{album.year}</p>}
              <Button onClick={() => handleDelete(album.id)} variant="destructive" size="sm" className="w-full">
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
