import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'

export default function ConfettiEffect({ trigger }) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (trigger && !firedRef.current) {
      firedRef.current = true
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#7c3aed', '#06b6d4', '#fbbf24', '#10b981', '#f472b6'],
      })
      setTimeout(() => { firedRef.current = false }, 3000)
    }
  }, [trigger])

  return null
}
