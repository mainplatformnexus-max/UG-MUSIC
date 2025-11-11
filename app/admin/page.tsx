"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadSongForm } from "@/components/admin/upload-song-form"
import { ManageArtistsForm } from "@/components/admin/manage-artists-form"
import { ManageAlbumsForm } from "@/components/admin/manage-albums-form"
import { ManageCarouselForm } from "@/components/admin/manage-carousel-form"
import { ManageCategoriesForm } from "@/components/admin/manage-categories-form"
import { ManageUsersTable } from "@/components/admin/manage-users-table"
import { UploadVideoForm } from "@/components/admin/upload-video-form"

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/")
    }
  }, [isAdmin, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Admin Panel</h1>

        <Tabs defaultValue="songs" className="space-y-6">
          <TabsList className="bg-white/10 backdrop-blur-xl border border-white/20">
            <TabsTrigger value="songs">Upload Songs</TabsTrigger>
            <TabsTrigger value="videos">Upload Videos</TabsTrigger>
            <TabsTrigger value="artists">Manage Artists</TabsTrigger>
            <TabsTrigger value="albums">Manage Albums</TabsTrigger>
            <TabsTrigger value="carousel">Manage Carousel</TabsTrigger>
            <TabsTrigger value="categories">Manage Categories</TabsTrigger>
            <TabsTrigger value="users">Manage Users</TabsTrigger>
          </TabsList>

          <TabsContent value="songs">
            <UploadSongForm />
          </TabsContent>

          <TabsContent value="videos">
            <UploadVideoForm />
          </TabsContent>

          <TabsContent value="artists">
            <ManageArtistsForm />
          </TabsContent>

          <TabsContent value="albums">
            <ManageAlbumsForm />
          </TabsContent>

          <TabsContent value="carousel">
            <ManageCarouselForm />
          </TabsContent>

          <TabsContent value="categories">
            <ManageCategoriesForm />
          </TabsContent>

          <TabsContent value="users">
            <ManageUsersTable />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
