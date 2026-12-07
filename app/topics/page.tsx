import type { Metadata } from "next"
import Link from "next/link"
import { getTopics } from "@/lib/posts"
import { PageHeader } from "@/components/page-header"
import { ArrowRight } from "@/components/icons"
import { TopicArt, topicBlurb } from "@/components/topic-art"
import { SITE_URL } from "@/lib/constants"

export const metadata: Metadata = {
  title: "Topics",
  description: "Browse Miswag Engineering articles by topic.",
  alternates: { canonical: `${SITE_URL}/topics/` },
}

export default async function TopicsPage() {
  const topics = await getTopics()
  return (
    <div className="wrap">
      <PageHeader title="Topics" count={topics.length} lede="What we write about, and where the depth is." />
      <div className="topic-grid pb-4">
        {topics.map((t, i) => {
          return (
            <Link key={t.slug} href={`/topics/${t.slug}/`} className="topic-card reveal" style={{ ["--d" as string]: `${(i % 3) * 0.08}s` }}>
              <TopicArt slug={t.slug} />
              <h2 className="mb-1.5 text-[28px] font-semibold tracking-[-0.03em]">{t.name}</h2>
              <p>{topicBlurb(t.slug, t.name)}</p>
              <span className="arrow-link text-sm">
                {t.count} {t.count === 1 ? "article" : "articles"} <ArrowRight size={16} />
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
