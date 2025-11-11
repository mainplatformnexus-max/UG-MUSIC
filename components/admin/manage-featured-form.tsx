"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ref as dbRef, set, onValue } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Upload } from "lucide-react"

export function ManageFeaturedForm() {
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [currentFeatured, setCurrentFeatured] = useState<any>(null)
  const { toast } = useToast()

  useEffect(() => {
    const featuredRef = dbRef(database, "featured")
    onValue(featuredRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        setCurrentFeatured(data)
        setTitle(data.title || "")
        setSubtitle(data.subtitle || "")
        setImageUrl(data.image || "")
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
      const featuredRef = dbRef(database, "featured")
      await set(featuredRef, {
        title,
        subtitle,
        image: imageUrl,
        updatedAt: Date.now(),
      })

      toast({
        title: "Success",
        description: "Featured artist updated successfully",
      })
    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: "Failed to update featured artist",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Manage Best Artist Featured</h2>
      <p className="text-white/60 text-sm mb-6">
        This will be displayed in the lower corner as the featured "Best Artist"
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="featuredTitle" className="text-white">
            Artist Name *
          </Label>
          <Input
            id="featuredTitle"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="I Know You Were"
            className="bg-white/5 border-white/20 text-white"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="featuredSubtitle" className="text-white">
            Subtitle
          </Label>
          <Input
            id="featuredSubtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Best Artist of the Month"
            className="bg-white/5 border-white/20 text-white"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="featuredImage" className="text-white">
            Artist Image URL *
          </Label>
          <Input
            id="featuredImage"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/artist.jpg"
            className="bg-white/5 border-white/20 text-white"
            required
          />
          <p className="text-xs text-white/50">Paste the direct link to the artist image</p>
        </div>

        {currentFeatured?.image && (
          <div className="space-y-2">
            <Label className="text-white">Current Featured Image</Label>
            <img
              src={currentFeatured.image || "/placeholder.svg"}
              alt="Current featured"
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}

        <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
          <Upload className="w-4 h-4 mr-2" />
          {uploading ? "Updating..." : "Update Featured Artist"}
        </Button>
      </form>
    </div>
  )
}
