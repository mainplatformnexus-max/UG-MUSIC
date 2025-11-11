import { initializeApp, getApps } from "firebase/app"
import { getAuth, GoogleAuthProvider } from "firebase/auth"
import { getDatabase } from "firebase/database"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: "AIzaSyCqwxsW2pmgU8v3IWq84LQ20quHEGc2mD4",
  authDomain: "luo-music-499bb.firebaseapp.com",
  databaseURL: "https://luo-music-499bb-default-rtdb.firebaseio.com",
  projectId: "luo-music-499bb",
  storageBucket: "luo-music-499bb.firebasestorage.app",
  messagingSenderId: "1090789311241",
  appId: "1:1090789311241:web:251818bad61dc693ce89d8",
  measurementId: "G-VXMZ3ZZ0TL",
}

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const database = getDatabase(app)
export const storage = getStorage(app)
