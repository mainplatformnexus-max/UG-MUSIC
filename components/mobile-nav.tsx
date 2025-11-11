"use client"

import { useState } from "react"
import { Menu, Home, Music2, Music, Users, Shield, LogOut, LogIn, SearchIcon, Video } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import { AuthDialog } from "@/components/auth-dialog"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import UGLogo from "@/components/ug-logo"

export default function MobileNav({ onMusicClick }: { onMusicClick?: () => void }) {
  const { user, logout, isAdmin } = useAuth()
  const pathname = usePathname()
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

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

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1.5 logo-container">
            <UGLogo className="w-16 h-10 flex-shrink-0" onMusicClick={onMusicClick} />
            <span className="text-2xl font-bold text-3d tracking-wide">MUSIC</span>
          </div>

          {/* Hamburger Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 glass-dark border-white/10 p-0">
              <div className="flex flex-col h-full">
                <div className="p-6 flex items-center justify-between border-b border-white/10">
                  <div className="flex items-center gap-1.5 logo-container">
                    <UGLogo className="w-16 h-10 flex-shrink-0" onMusicClick={onMusicClick} />
                    <span className="text-2xl font-bold text-3d tracking-wide">MUSIC</span>
                  </div>
                </div>

                {/* Search */}
                <div className="px-4 pt-4 mb-4">
                  <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
                    <SearchIcon className="w-4 h-4 text-white/40" />
                    <input
                      type="text"
                      placeholder="Search"
                      className="bg-transparent border-none outline-none text-sm text-white/80 placeholder:text-white/40 w-full"
                    />
                  </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 space-y-1">
                  {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link key={item.name} href={item.href} onClick={() => setIsOpen(false)}>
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

                {/* Auth UI */}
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
                        onClick={() => {
                          logout()
                          setIsOpen(false)
                        }}
                        variant="ghost"
                        className="w-full justify-start gap-2 h-9 text-white/70 hover:text-white hover:bg-white/5"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={() => {
                        setShowAuthDialog(true)
                        setIsOpen(false)
                      }}
                      className="w-full bg-white text-black hover:bg-white/90 h-10 gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {showAuthDialog && <AuthDialog onClose={() => setShowAuthDialog(false)} />}
    </>
  )
}
