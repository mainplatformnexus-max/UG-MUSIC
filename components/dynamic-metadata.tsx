"use client"

import { useEffect } from "react"

interface DynamicMetadataProps {
  currentTrack: {
    title: string
    artist: string
    cover?: string
  } | null
}

export default function DynamicMetadata({ currentTrack }: DynamicMetadataProps) {
  useEffect(() => {
    if (currentTrack) {
      document.title = `${currentTrack.title} by ${currentTrack.artist} - UG MUSIC`

      const updateFavicon = () => {
        // Remove existing favicons
        const existingFavicons = document.querySelectorAll("link[rel*='icon']")
        existingFavicons.forEach((favicon) => favicon.remove())

        // Add new favicon with artist cover
        const faviconUrl = currentTrack.cover || "/placeholder.svg?height=32&width=32"

        // Add multiple sizes for different devices
        const sizes = [
          { rel: "icon", size: "32x32" },
          { rel: "icon", size: "16x16" },
          { rel: "apple-touch-icon", size: "180x180" },
        ]

        sizes.forEach(({ rel, size }) => {
          const link = document.createElement("link")
          link.rel = rel
          link.href = faviconUrl
          if (rel === "icon") {
            link.sizes.value = size
          }
          document.head.appendChild(link)
        })
      }

      updateFavicon()

      const updateMetaTags = () => {
        // Update Open Graph tags
        let ogTitle = document.querySelector('meta[property="og:title"]')
        if (!ogTitle) {
          ogTitle = document.createElement("meta")
          ogTitle.setAttribute("property", "og:title")
          document.head.appendChild(ogTitle)
        }
        ogTitle.setAttribute("content", `${currentTrack.title} by ${currentTrack.artist} - UG MUSIC`)

        let ogDescription = document.querySelector('meta[property="og:description"]')
        if (!ogDescription) {
          ogDescription = document.createElement("meta")
          ogDescription.setAttribute("property", "og:description")
          document.head.appendChild(ogDescription)
        }
        ogDescription.setAttribute(
          "content",
          `Now playing: ${currentTrack.title} by ${currentTrack.artist} on Uganda's premier music streaming platform`,
        )

        let ogImage = document.querySelector('meta[property="og:image"]')
        if (!ogImage) {
          ogImage = document.createElement("meta")
          ogImage.setAttribute("property", "og:image")
          document.head.appendChild(ogImage)
        }
        ogImage.setAttribute("content", currentTrack.cover || "/placeholder.svg")

        // Update Twitter Card tags
        let twitterTitle = document.querySelector('meta[name="twitter:title"]')
        if (!twitterTitle) {
          twitterTitle = document.createElement("meta")
          twitterTitle.setAttribute("name", "twitter:title")
          document.head.appendChild(twitterTitle)
        }
        twitterTitle.setAttribute("content", `${currentTrack.title} by ${currentTrack.artist} - UG MUSIC`)

        let twitterImage = document.querySelector('meta[name="twitter:image"]')
        if (!twitterImage) {
          twitterImage = document.createElement("meta")
          twitterImage.setAttribute("name", "twitter:image")
          document.head.appendChild(twitterImage)
        }
        twitterImage.setAttribute("content", currentTrack.cover || "/placeholder.svg")

        // Update description meta tag
        const description = document.querySelector('meta[name="description"]')
        if (description) {
          description.setAttribute(
            "content",
            `Listen to ${currentTrack.title} by ${currentTrack.artist} on UG MUSIC - Uganda's premier music streaming platform`,
          )
        }
      }

      updateMetaTags()

      const addMusicStructuredData = () => {
        // Remove existing music structured data
        const existingScript = document.querySelector('script[data-music-schema="true"]')
        if (existingScript) {
          existingScript.remove()
        }

        // Add new structured data
        const script = document.createElement("script")
        script.type = "application/ld+json"
        script.setAttribute("data-music-schema", "true")
        script.textContent = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "MusicRecording",
          name: currentTrack.title,
          byArtist: {
            "@type": "MusicGroup",
            name: currentTrack.artist,
          },
          image: currentTrack.cover,
          inAlbum: {
            "@type": "MusicAlbum",
            name: "UG MUSIC Collection",
          },
          genre: "Uganda Music",
          isPartOf: {
            "@type": "MusicPlaylist",
            name: "UG MUSIC - Uganda Music Streaming",
          },
        })
        document.head.appendChild(script)
      }

      addMusicStructuredData()
    } else {
      // Reset to default when no track is playing
      document.title = "UG MUSIC - Uganda's Premier Music Streaming Platform | Listen to Ugandan Artists"

      // Reset favicon to default
      const existingFavicons = document.querySelectorAll("link[rel*='icon']")
      existingFavicons.forEach((favicon) => favicon.remove())

      const defaultFavicon = document.createElement("link")
      defaultFavicon.rel = "icon"
      defaultFavicon.href =
        "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/original-0d5c9c3fad00f7671c5aaab7ea12b23f-removebg-preview-Lo7rwiCgp8jYITJL20ypvSeyjOb9rg.png"
      document.head.appendChild(defaultFavicon)
    }
  }, [currentTrack])

  return null
}
