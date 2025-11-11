"use client"

import { useState, useEffect } from "react"
import { ref as dbRef, onValue, remove } from "firebase/database"
import { database } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Trash2, Shield } from "lucide-react"

export function ManageUsersTable() {
  const [users, setUsers] = useState<any[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const usersRef = dbRef(database, "users")
    onValue(usersRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const usersList = Object.entries(data).map(([id, user]: any) => ({
          id,
          ...user,
        }))
        usersList.sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
        setUsers(usersList)
      } else {
        setUsers([])
      }
    })
  }, [])

  const handleDelete = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const userRef = dbRef(database, `users/${userId}`)
      await remove(userRef)
      toast({
        title: "Success",
        description: "User deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      })
    }
  }

  const formatRelativeTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes} min${minutes !== 1 ? "s" : ""} ago`
    if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`
    return `${days} day${days !== 1 ? "s" : ""} ago`
  }

  const isUserAdmin = (email: string) => {
    const adminEmails = ["lightstarrecord@gmail.com", "mainplatform.nexus@gmail.com"]
    return adminEmails.includes(email)
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Manage Users</h2>
        <div className="text-white/70 text-sm">Total Users: {users.length}</div>
      </div>

      {users.length === 0 ? (
        <p className="text-white/50 text-center py-8">No users registered yet</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left py-3 px-4 text-white font-semibold">User</th>
                <th className="text-left py-3 px-4 text-white font-semibold">Email</th>
                <th className="text-left py-3 px-4 text-white font-semibold">Registered</th>
                <th className="text-left py-3 px-4 text-white font-semibold">Last Login</th>
                <th className="text-right py-3 px-4 text-white font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL || "/placeholder.svg"}
                          alt={user.displayName}
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
                          {user.displayName?.charAt(0) || "?"}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{user.displayName || "Anonymous"}</span>
                          {isUserAdmin(user.email) && <Shield className="w-4 h-4 text-yellow-500" title="Admin" />}
                        </div>
                        <span className="text-white/50 text-xs">UID: {user.uid?.slice(0, 8)}...</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/70">{user.email}</td>
                  <td className="py-3 px-4 text-white/70">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="py-3 px-4 text-white/70">
                    {user.lastLoginAt ? formatRelativeTime(user.lastLoginAt) : "N/A"}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {!isUserAdmin(user.email) ? (
                      <Button onClick={() => handleDelete(user.id)} variant="destructive" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    ) : (
                      <span className="text-white/50 text-sm">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
