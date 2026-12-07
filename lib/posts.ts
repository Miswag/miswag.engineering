import { getArticles, getArticleContent, getCategories } from "@/lib/data"
import { withBasePath } from "@/lib/utils"
import type { Placeholder, PostSummary } from "@/lib/format"
import { placeholderFor } from "@/lib/placeholder"

export { formatDate, formatShortDate, formatLongDate } from "@/lib/format"
export type { PostSummary } from "@/lib/format"

export interface Topic {
  id: number
  slug: string
  name: string
  count: number
}

export interface Post {
  slug: string
  title: string
  description: string
  date: string // ISO yyyy-mm-dd
  year: number
  keywords: string[]
  directory: string
  cover: string | null
  coverFile: string | null
  coverPh: Placeholder | null
  /** Byline name only; there is no per-author page. */
  author: string | null
  topic: Topic | null
  readingMinutes: number
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Accepts yyyy-m-d as well as yyyy-mm-dd and returns zero-padded ISO. */
export function normalizeDate(value: string): string {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value.trim())
  if (!m) throw new Error(`Invalid article date "${value}", expected YYYY-MM-DD`)
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`
}

function readingMinutes(markdown: string): number {
  // Code is skimmed rather than read, so it counts at a third of the weight of prose.
  const code = (markdown.match(/```[\s\S]*?```/g) || []).join(" ")
  const prose = markdown.replace(/```[\s\S]*?```/g, " ")
  const words = (s: string) => (s.match(/[A-Za-z0-9؀-ۿ]+/g) || []).length
  return Math.max(1, Math.round((words(prose) + words(code) / 3) / 230))
}

let cache: Promise<{ posts: Post[]; topics: Topic[] }> | null = null

async function load() {
  const [articles, categories] = await Promise.all([getArticles(), getCategories()])
  const topics: Topic[] = categories.map((c) => ({
    id: c.category_id,
    slug: slugify(c.category_name),
    name: c.category_name,
    count: articles.filter((a) => a.category_id === c.category_id).length,
  }))

  const posts = await Promise.all(
    articles.map(async (a): Promise<Post> => {
      const md = await getArticleContent(a.article_directory)
      const date = normalizeDate(a.article_created_at)
      return {
        slug: a.article_id,
        title: a.article_title,
        description: a.article_description,
        date,
        year: Number(date.slice(0, 4)),
        keywords: a.article_keywords || [],
        directory: a.article_directory,
        cover: a.featured_image ? withBasePath(`/data/${a.article_directory}/${a.featured_image}`) : null,
        coverFile: a.featured_image || null,
        coverPh: a.featured_image ? await placeholderFor(a.article_directory, a.featured_image) : null,
        author: a.author_name?.trim() || null,
        topic: topics.find((t) => t.id === a.category_id) || null,
        readingMinutes: readingMinutes(md),
      }
    }),
  )
  posts.sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : x.title.localeCompare(y.title)))
  return { posts, topics }
}

function data() {
  if (!cache) cache = load()
  return cache
}

export async function getPosts() {
  return (await data()).posts
}

export async function getPost(slug: string) {
  return (await data()).posts.find((p) => p.slug === slug) || null
}

/** Topics that have at least one post, largest first. */
export async function getTopics(includeEmpty = false) {
  const topics = (await data()).topics
  return (includeEmpty ? topics : topics.filter((t) => t.count > 0)).slice().sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export function toSummary(p: Post): PostSummary {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    year: p.year,
    keywords: p.keywords,
    authorName: p.author || "Miswag Engineering",
    topicName: p.topic?.name || "",
    topicSlug: p.topic?.slug || "",
    readingMinutes: p.readingMinutes,
    cover: p.cover,
    coverPh: p.coverPh,
  }
}
