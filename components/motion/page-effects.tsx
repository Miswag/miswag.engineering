"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { motionOff } from "./motion"

/**
 * Fades `.reveal` elements up as they scroll into view, re-run for each page.
 *
 * Page changes themselves animate through React's <ViewTransition> (see app/template.tsx and
 * components/cards.tsx): Next.js navigations are React transitions, so the browser only swaps
 * pages once the next one is ready and the current page stays responsive until then.
 */
export function PageEffects() {
  const pathname = usePathname()

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".reveal:not(.in)")]
    if (motionOff() || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in")
            io.unobserve(e.target)
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [pathname])

  return null
}
