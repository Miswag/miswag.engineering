import type { MetadataRoute } from "next"
import { getPosts, getTopics } from "@/lib/posts"
import { SITE_URL } from "@/lib/constants"

export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, topics] = await Promise.all([getPosts(), getTopics()])
  // Use the newest post date instead of the build time, so the sitemap only changes when content does.
  const latest = posts[0]?.date
  const page = (path: string, priority: number, lastModified = latest) => ({ url: `${SITE_URL}${path}`, lastModified, priority })
  return [
    page("/", 1),
    page("/articles/", 0.9),
    page("/topics/", 0.6),
    ...posts.map((p) => page(`/articles/${p.slug}/`, 0.8, p.date)),
    ...topics.map((t) => page(`/topics/${t.slug}/`, 0.6, posts.find((p) => p.topic?.slug === t.slug)?.date)),
  ]
}
