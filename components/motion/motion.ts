/** Shared motion helpers. Client-only. */

/** True when the visitor asks the system for reduced motion. */
export function motionOff(): boolean {
  if (typeof window === "undefined") return true
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Runs `update` inside a view transition when the browser supports it and motion is on. */
export function withViewTransition(update: () => void | Promise<void>) {
  if (!document.startViewTransition || motionOff()) {
    void update()
    return
  }
  document.startViewTransition(update).finished.catch(() => {})
}
