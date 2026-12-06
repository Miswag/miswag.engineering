// Client-safe helpers and types (no Node APIs).

/** Subset of Post passed to client components. */
export interface PostSummary {
  slug: string
  title: string
  description: string
  date: string
  year: number
  keywords: string[]
  authorName: string
  topicName: string
  topicSlug: string
  readingMinutes: number
  cover: string | null
}

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const shortFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const longFmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })

export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`))
export const formatShortDate = (iso: string) => shortFmt.format(new Date(`${iso}T00:00:00Z`))
export const formatLongDate = (iso: string) => longFmt.format(new Date(`${iso}T00:00:00Z`))

