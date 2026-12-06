import type { Metadata } from "next"
import { getPosts, getTopics, toSummary } from "@/lib/posts"
import { PageHeader } from "@/components/page-header"
import { ArticlesBrowser } from "@/components/articles-browser"
import { RssIcon } from "@/components/icons"
import { SITE_URL } from "@/lib/constants"
import { withBasePath } from "@/lib/utils"

export const metadata: Metadata = {
  title: "All articles",
  description: "Everything the Miswag engineering team has written, newest first.",
  alternates: { canonical: `${SITE_URL}/articles/` },
}

export default async function ArticlesPage() {
  const [posts, topics] = await Promise.all([getPosts(), getTopics()])
  return (
    <div className="wrap">
      <PageHeader
        title="All articles"
        count={posts.length}
        lede="Everything the Miswag engineering team has written, newest first."
        actions={
          <a
            href={withBasePath("/feed.xml")}
            className="inline-flex h-[38px] items-center gap-2 rounded-full border border-line px-3.5 text-sm font-medium text-fg transition-colors hover:border-fg"
          >
            <RssIcon size={15} className="text-accent" /> RSS feed
          </a>
        }
      />
      <ArticlesBrowser posts={posts.map(toSummary)} topics={topics.map((t) => ({ slug: t.slug, name: t.name, count: t.count }))} />
    </div>
  )
}
