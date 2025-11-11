"use client"

import type React from "react"

import { Home, Music2, Music, Users, LogOut, LogIn, Shield, SearchIcon, Video } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import { AuthDialog } from "@/components/auth-dialog"
import { useState } from "react"
import UGLogo from "@/components/ug-logo"

export default function Sidebar({ onMusicClick }: { onMusicClick?: () => void }) {
  const { user, logout, isAdmin } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const navigation = [
    { name: "Home", icon: Home, href: "/" },
    { name: "Songs", icon: Music, href: "/songs" },
    { name: "Videos", icon: Video, href: "/videos" },
    { name: "Albums", icon: Music2, href: "/albums" },
    { name: "Artists", icon: Users, href: "/artists" },
  ]

  if (isAdmin) {
    navigation.push({ name: "Admin", icon: Shield, href: "/admin" })
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <>
      <aside className="hidden md:flex w-60 flex-shrink-0 glass-dark border-r border-white/10 flex-col">
        <div className="p-6 flex items-center gap-2 logo-container">
          <UGLogo onMusicClick={onMusicClick} className="w-20 h-12 flex-shrink-0" />
          <span className="text-3xl font-bold text-3d tracking-wide">MUSIC</span>
        </div>

        <div className="px-4 mb-4">
          <form onSubmit={handleSearch} className="glass rounded-lg px-3 py-2 flex items-center gap-2">
            <SearchIcon className="w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-white/80 placeholder:text-white/40 w-full"
            />
          </form>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-3 h-10 ${
                    isActive
                      ? "bg-white/10 text-white hover:bg-white/15"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Button>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9">
                  <AvatarImage
                    src={user.photoURL || "/user-profile-illustration.png"}
                    alt={user.displayName || "User"}
                  />
                  <AvatarFallback>{user.displayName?.[0] || "U"}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.displayName || "User"}</p>
                  {isAdmin ? (
                    <p className="text-xs text-purple-400">Admin</p>
                  ) : (
                    <p className="text-xs text-white/50 truncate">{user.email}</p>
                  )}
                </div>
              </div>
              <Button
                onClick={logout}
                variant="ghost"
                className="w-full justify-start gap-2 h-9 text-white/70 hover:text-white hover:bg-white/5"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => setShowAuthDialog(true)}
              className="w-full bg-white text-black hover:bg-white/90 h-10 gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          )}
        </div>
      </aside>

      {showAuthDialog && <AuthDialog onClose={() => setShowAuthDialog(false)} />}
    </>
  )
}
