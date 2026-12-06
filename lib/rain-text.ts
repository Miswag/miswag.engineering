import { getArticleContent } from "@/lib/data"
import { getPosts } from "@/lib/posts"

/** How many of the newest posts feed the footer rain, and how much of each. */
const POSTS = 5
const CHARS_PER_POST = 700

/** Markdown → plain prose: no code, tables, images, links targets, HTML or markup symbols. */
function toProse(md: string): string {
  return md
    .replace(/^---[\s\S]*?\n---\n/, " ") // front matter
    .replace(/```[\s\S]*?```/g, " ") // fenced code
    .replace(/`[^`\n]*`/g, " ") // inline code
    .replace(/^\s*\|.*\|\s*$/gm, " ") // table rows
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → their text
    .replace(/<[^>]+>/g, " ") // HTML
    .replace(/https?:\/\/\S+/g, " ") // bare URLs
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "") // headings, quotes, list markers
    .replace(/[*_~#|]+/g, "") // emphasis and leftovers
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7e\s]/g, "") // keep printable ASCII: the rain is drawn from a small glyph atlas
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * The text the footer's code rain is made of: the title and opening of each of the newest posts.
 * Runs at build time, so the rain always shows the latest articles without any client fetch.
 */
export async function getRainText(): Promise<string> {
  const posts = (await getPosts()).slice(0, POSTS)
  const parts = await Promise.all(
    posts.map(async (p) => {
      const body = toProse(await getArticleContent(p.directory))
      const cut = body.slice(0, CHARS_PER_POST)
      return `${toProse(p.title)} ${cut.slice(0, Math.max(cut.lastIndexOf(" "), 0)) || cut}`
    }),
  )
  return parts.join(" / ")
}
