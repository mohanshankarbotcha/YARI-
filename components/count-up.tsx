'use client'

import { useState, useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'

interface CountUpProps {
  to: number
  duration?: number
  className?: string
}

export function CountUp({ to, duration = 1500, className }: CountUpProps) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!isInView || hasAnimated.current) return
    hasAnimated.current = true

    const startTime = Date.now()
    const endTime = startTime + duration

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)

    const animate = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)
      const easedProgress = easeOutQuart(progress)
      const currentCount = Math.floor(easedProgress * to)

      setCount(currentCount)

      if (now < endTime) {
        requestAnimationFrame(animate)
      } else {
        setCount(to)
      }
    }

    requestAnimationFrame(animate)
  }, [isInView, to, duration])

  return (
    <span ref={ref} className={className}>
      {count}
    </span>
  )
}
