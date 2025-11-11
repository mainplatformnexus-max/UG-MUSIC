import { type NextRequest, NextResponse } from "next/server"
import ytdl from "@distube/ytdl-core"

export const runtime = "nodejs"
export const maxDuration = 60

function createYouTubeAgent() {
  const cookiesEnv = process.env.YOUTUBE_COOKIES
  console.log("[v0] YOUTUBE_COOKIES exists:", !!cookiesEnv)

  let cookies = undefined
  if (cookiesEnv) {
    try {
      const allCookies = JSON.parse(cookiesEnv)
      cookies = allCookies.filter((cookie: any) => cookie.domain.includes("youtube.com"))
      console.log("[v0] Parsed", cookies.length, "YouTube cookies")
    } catch (e) {
      console.error("[v0] Failed to parse YOUTUBE_COOKIES:", e)
    }
  }

  return ytdl.createAgent(cookies, {
    localAddress: undefined,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.5",
      "Accept-Encoding": "gzip, deflate, br",
      DNT: "1",
      Connection: "keep-alive",
      "Upgrade-Insecure-Requests": "1",
    },
  })
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const url = searchParams.get("url")
    const title = searchParams.get("title") || "audio"

    if (!url) {
      return NextResponse.json({ error: "YouTube URL is required" }, { status: 400 })
    }

    console.log("[v0] Downloading audio from YouTube")

    if (!ytdl.validateURL(url)) {
      return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 })
    }

    const agent = createYouTubeAgent()
    const info = await ytdl.getInfo(url, { agent })
    const audioFormats = ytdl.filterFormats(info.formats, "audioonly")
    const bestAudio = audioFormats.find((f) => f.audioBitrate && f.audioBitrate >= 128) || audioFormats[0]

    if (!bestAudio) {
      throw new Error("No audio format available")
    }

    const response = await fetch(bestAudio.url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "*/*",
        "Accept-Language": "en-US,en;q=0.5",
        Range: "bytes=0-",
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch audio")
    }

    const buffer = await response.arrayBuffer()
    const cleanTitle = title.replace(/[^a-z0-9]/gi, "_").toLowerCase()

    console.log("[v0] Successfully downloaded audio")

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": `attachment; filename="${cleanTitle}.mp3"`,
        "Content-Length": buffer.byteLength.toString(),
      },
    })
  } catch (error: any) {
    console.error("[v0] YouTube download error:", error)
    return NextResponse.json({ error: error.message || "Failed to download audio" }, { status: 500 })
  }
}
