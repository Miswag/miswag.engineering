"use client"

import { useEffect, useRef } from "react"
import { mountFloorRain } from "./floor-rain"

/**
 * Footer background: falling characters from the newest articles (see lib/rain-text.ts), laid on a
 * floor that tilts away into the distance. Fills its positioned parent; put content on top of it.
 * Decorative, so it is hidden from assistive tech.
 */
export function CodeRain({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => mountFloorRain(ref.current!, text), [text])
  return (
    <div className="code-rain" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
