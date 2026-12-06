import type { PostSummary } from "@/lib/format"

/** Case-insensitive match across the fields a reader would search by. */
export function matches(p: PostSummary, q: string): boolean {
  const s = q.trim().toLowerCase()
  if (!s) return true
  return [p.title, p.description, p.topicName, p.authorName, ...p.keywords].some((f) => f.toLowerCase().includes(s))
}

/** Wraps each occurrence of `q` in <mark>. */
export function Highlight({ text, q }: { text: string; q: string }) {
  const s = q.trim()
  if (!s) return <>{text}</>
  const re = new RegExp(`(${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig")
  return (
    <>
      {text.split(re).map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))}
    </>
  )
}
