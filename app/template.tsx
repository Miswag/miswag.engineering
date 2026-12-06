import { ViewTransition } from "react"

/**
 * Templates remount on every navigation, so this <ViewTransition> fades the old page out and the
 * new one in (classes page-out / page-in in app/site.css). Shared covers morph on top of it.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}
