"use client"

import { useState, useEffect, useRef } from "react"

interface UGLogoProps {
  className?: string
  onMusicClick?: () => void
}

export default function UGLogo({ className = "", onMusicClick }: UGLogoProps) {
  const [isSpinning, setIsSpinning] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const startSpinning = () => {
    setIsSpinning(true)
    setTimeout(() => {
      setIsSpinning(false)
    }, 2000)
  }

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = setTimeout(() => {
      startSpinning()
    }, 60000)
  }

  const handleClick = () => {
    startSpinning()
    resetTimer()
  }

  useEffect(() => {
    resetTimer()

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!isSpinning && timerRef.current) {
      resetTimer()
    }
  }, [isSpinning])

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <svg
        viewBox="0 0 200 100"
        className={`w-20 h-12 flex-shrink-0 ${isSpinning ? "animate-spin-fast" : ""} cursor-pointer transition-transform hover:scale-105`}
        onClick={handleClick}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* U Letter - Multiple curved strokes */}
        <path
          d="M 20 15 L 20 55 Q 20 75 40 75 Q 60 75 60 55 L 60 15"
          stroke="#FF8C00"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 26 15 L 26 55 Q 26 70 40 70 Q 54 70 54 55 L 54 15"
          stroke="#2C2C2C"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 30 15 L 30 55 Q 30 66 40 66 Q 50 66 50 55 L 50 15"
          stroke="#FF8C00"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* G Letter - Curved with opening */}
        <path
          d="M 150 25 Q 120 15 100 25 Q 85 35 85 55 Q 85 75 100 85 Q 120 95 145 85 L 145 55 L 125 55"
          stroke="#FF8C00"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 145 28 Q 122 20 105 28 Q 92 37 92 55 Q 92 73 105 82 Q 122 90 140 82 L 140 55 L 125 55"
          stroke="#2C2C2C"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 140 32 Q 124 25 110 32 Q 98 40 98 55 Q 98 70 110 78 Q 124 85 135 78 L 135 55 L 125 55"
          stroke="#FF8C00"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Additional swoosh details */}
        <path
          d="M 65 20 Q 75 18 85 22"
          stroke="#FF8C00"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M 67 25 Q 77 23 87 27"
          stroke="#2C2C2C"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>

      <span
        className="text-3xl font-bold text-3d tracking-wide cursor-pointer hover:scale-105 transition-transform"
        onClick={onMusicClick}
      >
        MUSIC
      </span>
    </div>
  )
}
