"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, set, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Save } from "lucide-react"

export function ManageCategoriesForm() {
  const [bestArtistImageUrl, setBestArtistImageUrl] = useState("")
  const [currentBestArtistUrl, setCurrentBestArtistUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const bestArtistRef = dbRef(database, "featured/bestArtist")
    onValue(bestArtistRef, (snapshot) => {
      const data = snapshot.val()
      if (data?.image) {
        setCurrentBestArtistUrl(data.image)
      }
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!bestArtistImageUrl) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const bestArtistRef = dbRef(database, "featured/bestArtist")
      await set(bestArtistRef, {
        image: bestArtistImageUrl,
        updatedAt: Date.now(),
      })

      toast({
        title: "Success",
        description: "Best artist image updated successfully",
      })

      setBestArtistImageUrl("")
      setCurrentBestArtistUrl(bestArtistImageUrl)
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Failed to update image",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Manage Featured Sections</h2>

      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold text-white mb-4">Best Artist Image</h3>
          <p className="text-white/70 text-sm mb-4">This image appears in the bottom right corner of the homepage</p>

          {currentBestArtistUrl && (
            <div className="mb-4">
              <Label className="text-white mb-2 block">Current Image:</Label>
              <img
                src={currentBestArtistUrl || "/placeholder.svg"}
                alt="Best Artist"
                className="w-64 h-64 object-cover rounded-lg"
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bestArtistImage" className="text-white">
                Best Artist Image URL
              </Label>
              <Input
                id="bestArtistImage"
                type="url"
                value={bestArtistImageUrl}
                onChange={(e) => setBestArtistImageUrl(e.target.value)}
                placeholder="https://example.com/best-artist.jpg"
                className="bg-white/5 border-white/20 text-white"
              />
              <p className="text-xs text-white/50">Paste the direct link to the best artist image</p>
            </div>

            <Button
              type="submit"
              disabled={uploading || !bestArtistImageUrl}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {uploading ? "Updating..." : "Update Best Artist Image"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
