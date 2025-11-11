"use client"

import Sidebar from "@/components/sidebar"
import VideosContent from "@/components/videos-content"
import RightSidebar from "@/components/right-sidebar"
import AnimatedBackground from "@/components/animated-background"
import MobileNav from "@/components/mobile-nav"

export default function VideosPage() {
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <AnimatedBackground />

      <MobileNav />

      <div className="relative z-10 flex h-full pt-14 md:pt-0">
        <Sidebar />
        <VideosContent />
        <RightSidebar />
      </div>
    </div>
  )
}
