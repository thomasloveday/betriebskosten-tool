"use client"

import { useEffect, useRef, useState } from "react"

const DURATION_MS = 500
const BADGE_MS = 1800

/**
 * Eases a displayed number towards `target` and reports the last change for a short-lived badge.
 * With reduced motion the number jumps; the badge still shows.
 */
export function useAnimatedNumber(target: number | null) {
  const [display, setDisplay] = useState(target)
  const [delta, setDelta] = useState<{ value: number; id: number } | null>(null)
  const shown = useRef(target)
  const last = useRef(target)

  useEffect(() => {
    if (target == null) {
      last.current = target
      shown.current = target
      setDisplay(target)
      return
    }
    const prev = last.current
    last.current = target
    if (prev == null || Math.abs(target - prev) < 0.005) {
      shown.current = target
      setDisplay(target)
      return
    }

    setDelta({ value: target - prev, id: Date.now() })
    const from = shown.current ?? prev
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      shown.current = target
      setDisplay(target)
      return
    }
    const start = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION_MS)
      const v = from + (target - from) * (1 - Math.pow(1 - p, 3))
      shown.current = v
      setDisplay(v)
      if (p < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [target])

  useEffect(() => {
    if (!delta) return
    const id = setTimeout(() => setDelta(null), BADGE_MS)
    return () => clearTimeout(id)
  }, [delta])

  return { display, delta: delta?.value ?? null, deltaId: delta?.id ?? 0 }
}
