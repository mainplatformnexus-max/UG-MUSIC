"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, push, set, onValue, remove } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Plus, Trash2 } from "lucide-react"

export function ManageArtistsForm() {
  const [name, setName] = useState("")
  const [bio, setBio] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [artists, setArtists] = useState<any[]>([])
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
      } else {
        setArtists([])
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !imageUrl) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const artistsRef = dbRef(database, "artists")
      const newArtistRef = push(artistsRef)
      await set(newArtistRef, {
        name,
        bio,
        image: imageUrl,
        createdAt: Date.now(),
      })

      toast({
        title: "Success",
        description: "Artist added successfully",
      })

      setName("")
      setBio("")
      setImageUrl("")
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Failed to add artist",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (artistId: string) => {
    if (!confirm("Are you sure you want to delete this artist?")) return

    try {
      const artistRef = dbRef(database, `artists/${artistId}`)
      await remove(artistRef)
      toast({
        title: "Success",
        description: "Artist deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete artist",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Add New Artist</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="artistName" className="text-white">
              Artist Name *
            </Label>
            <Input
              id="artistName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="artistBio" className="text-white">
              Bio
            </Label>
            <Textarea
              id="artistBio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="artistImage" className="text-white">
              Artist Image URL *
            </Label>
            <Input
              id="artistImage"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/artist.jpg"
              className="bg-white/5 border-white/20 text-white"
              required
            />
            <p className="text-xs text-white/50">Paste the direct link to the artist image</p>
          </div>

          <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            {uploading ? "Adding..." : "Add Artist"}
          </Button>
        </form>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Existing Artists</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {artists.map((artist) => (
            <div key={artist.id} className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3">
              <img
                src={artist.image || "/placeholder.svg"}
                alt={artist.name}
                className="w-full h-32 object-cover rounded-lg"
              />
              <h3 className="text-white font-semibold">{artist.name}</h3>
              {artist.bio && <p className="text-white/70 text-sm line-clamp-2">{artist.bio}</p>}
              <Button onClick={() => handleDelete(artist.id)} variant="destructive" size="sm" className="w-full">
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
