import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "YouTube URL is required" }, { status: 400 })
    }

    // Extract video ID from YouTube URL
    const videoId = extractVideoId(url)
    if (!videoId) {
      return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 })
    }

    // Use a third-party API to convert YouTube to audio
    // Using RapidAPI's YouTube to MP3 converter as an example
    const response = await fetch(`https://youtube-mp36.p.rapidapi.com/dl?id=${videoId}`, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": process.env.RAPIDAPI_KEY || "",
        "X-RapidAPI-Host": "youtube-mp36.p.rapidapi.com",
      },
    })

    const data = await response.json()

    if (data.status === "ok" && data.link) {
      return NextResponse.json({
        success: true,
        audioUrl: data.link,
        title: data.title,
        duration: data.duration,
      })
    } else {
      return NextResponse.json({ error: "Failed to convert video" }, { status: 500 })
    }
  } catch (error) {
    console.error("[v0] YouTube conversion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      return match[1]
    }
  }

  return null
}
