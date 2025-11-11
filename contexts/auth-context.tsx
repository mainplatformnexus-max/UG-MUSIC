"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import {
  type User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth"
import { auth, googleProvider, database } from "@/lib/firebase"
import { ref as dbRef, set, get } from "firebase/database"

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  isAdmin: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signUpWithEmail: async () => {},
  signInWithEmail: async () => {},
  logout: async () => {},
  isAdmin: false,
  signOut: async () => {},
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  const saveUserToDatabase = async (user: User) => {
    try {
      const userRef = dbRef(database, `users/${user.uid}`)
      const snapshot = await get(userRef)

      if (!snapshot.exists()) {
        // Only create if user doesn't exist
        await set(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || "Anonymous",
          photoURL: user.photoURL || null,
          createdAt: Date.now(),
          lastLoginAt: Date.now(),
        })
      } else {
        // Update last login time
        await set(userRef, {
          ...snapshot.val(),
          lastLoginAt: Date.now(),
        })
      }
    } catch (error) {
      console.error("Error saving user to database:", error)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      const adminEmails = ["lightstarrecord@gmail.com", "mainplatform.nexus@gmail.com"]
      setIsAdmin(user ? adminEmails.includes(user.email || "") : false)

      if (user) {
        await saveUserToDatabase(user)
      }

      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      await saveUserToDatabase(result.user)
    } catch (error) {
      console.error("Error signing in with Google:", error)
      throw error
    }
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(result.user, { displayName })
      await saveUserToDatabase(result.user)
    } catch (error) {
      console.error("Error signing up with email:", error)
      throw error
    }
  }

  const signInWithEmail = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      await saveUserToDatabase(result.user)
    } catch (error) {
      console.error("Error signing in with email:", error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await firebaseSignOut(auth)
    } catch (error) {
      console.error("Error signing out:", error)
      throw error
    }
  }

  const signOut = logout

  return (
    <AuthContext.Provider
      value={{ user, loading, signInWithGoogle, signUpWithEmail, signInWithEmail, logout, isAdmin, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}
