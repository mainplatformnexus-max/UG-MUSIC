import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "UG MUSIC - Ugandans No.1 Music Platform | Free Download | Stream Ugandan Artists",
  description:
    "Ugandans No.1 Music Platform and Free Download. Discover, stream, and download the best Uganda music, audio, and media content for free. Listen to top Ugandan artists, Afrobeat, Gospel, Hip-Hop, and more. Your premier gateway to East African music streaming and downloads.",
  keywords: [
    "Uganda music",
    "Ugandan artists",
    "free music download Uganda",
    "download Ugandan songs",
    "Uganda music platform",
    "Ugandans No.1 music",
    "East Africa music",
    "African music streaming",
    "Kampala music",
    "Ugandan songs",
    "Afrobeat Uganda",
    "Ugandan Gospel",
    "Uganda Hip-Hop",
    "streaming platform Uganda",
    "listen Ugandan music online",
    "Uganda audio content",
    "Uganda media",
    "Ugandan entertainment",
    "East African artists",
    "free music streaming Uganda",
    "download Uganda music free",
  ],
  authors: [{ name: "UG MUSIC" }],
  creator: "UG MUSIC",
  publisher: "UG MUSIC",
  generator: "v0.app",
  applicationName: "UG MUSIC",
  referrer: "origin-when-cross-origin",
  metadataBase: new URL("https://ug-music.nexusplatform.site"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_UG",
    url: "https://ug-music.nexusplatform.site",
    title: "UG MUSIC - Ugandans No.1 Music Platform | Free Download",
    description:
      "Ugandans No.1 Music Platform and Free Download. Discover, stream, and download the best Uganda music for free. Listen to top Ugandan artists across all genres.",
    siteName: "UG MUSIC",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "UG MUSIC - Uganda's No.1 Music Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UG MUSIC - Ugandans No.1 Music Platform | Free Download",
    description: "Ugandans No.1 Music Platform and Free Download. Stream and download the best Uganda music for free.",
    images: ["/og-image.png"],
    creator: "@ugmusic",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "UG MUSIC",
              alternateName: "Uganda Music Streaming Platform",
              url: "https://ug-music.nexusplatform.site",
              description:
                "Ugandans No.1 Music Platform and Free Download - Uganda's premier music streaming platform featuring top Ugandan artists and East African music content",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://ug-music.nexusplatform.site/search?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
              provider: {
                "@type": "Organization",
                name: "UG MUSIC",
                logo: {
                  "@type": "ImageObject",
                  url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/original-0d5c9c3fad00f7671c5aaab7ea12b23f-removebg-preview-Lo7rwiCgp8jYITJL20ypvSeyjOb9rg.png",
                },
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "MusicPlaylist",
              name: "UG MUSIC - Trending Uganda Music",
              description: "Stream and download the latest and trending music from Uganda and East Africa for free",
              genre: ["Afrobeat", "Gospel", "Hip-Hop", "R&B", "Dancehall", "Reggae"],
            }),
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
