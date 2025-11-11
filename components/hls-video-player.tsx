"use client"

import { useEffect, useRef } from "react"

interface HLSVideoPlayerProps {
  src: string
  poster?: string
  className?: string
}

export default function HLSVideoPlayer({ src, poster, className = "" }: HLSVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!videoRef.current) return

    const video = videoRef.current

    // Check if HLS is supported natively (Safari, iOS)
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src
    } else {
      // For other browsers, we'll use HLS.js
      const loadHls = async () => {
        // Dynamically import HLS.js
        const Hls = (await import("hls.js")).default

        if (Hls.isSupported()) {
          const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
          })

          hls.loadSource(src)
          hls.attachMedia(video)

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            console.log("[v0] HLS manifest loaded successfully")
          })

          hls.on(Hls.Events.ERROR, (event, data) => {
            console.error("[v0] HLS.js error:", data)
            if (data.fatal) {
              switch (data.type) {
                case Hls.ErrorTypes.NETWORK_ERROR:
                  console.error("[v0] Fatal network error, trying to recover")
                  hls.startLoad()
                  break
                case Hls.ErrorTypes.MEDIA_ERROR:
                  console.error("[v0] Fatal media error, trying to recover")
                  hls.recoverMediaError()
                  break
                default:
                  console.error("[v0] Cannot recover from fatal error")
                  hls.destroy()
                  break
              }
            }
          })

          return () => {
            hls.destroy()
          }
        } else {
          console.error("[v0] HLS is not supported in this browser")
          // Fallback to native video element
          video.src = src
        }
      }

      loadHls()
    }
  }, [src])

  return (
    <video ref={videoRef} controls poster={poster} className={className} playsInline preload="metadata">
      Your browser does not support the video tag.
    </video>
  )
}
