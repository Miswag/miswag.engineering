import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPosts, getTopics, toSummary } from "@/lib/posts"
import { PageHeader } from "@/components/page-header"
import { PostCard } from "@/components/cards"
import { topicBlurb } from "@/components/topic-art"
import { ChevronRight } from "@/components/icons"
import { SITE_URL } from "@/lib/constants"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export async function generateStaticParams() {
  return (await getTopics()).map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const topic = (await getTopics()).find((t) => t.slug === slug)
  if (!topic) return {}
  return {
    title: topic.name,
    description: `Miswag Engineering articles about ${topic.name.toLowerCase()}.`,
    alternates: { canonical: `${SITE_URL}/topics/${slug}/` },
  }
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params
  const [topics, posts] = await Promise.all([getTopics(), getPosts()])
  const topic = topics.find((t) => t.slug === slug)
  if (!topic) notFound()
  const list = posts.filter((p) => p.topic?.slug === slug).map(toSummary)
  return (
    <div className="wrap">
      <PageHeader
        title={topic.name}
        lede={topicBlurb(topic.slug, topic.name)}
        count={list.length}
        eyebrow={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium">
            <Link href="/topics/" className="text-muted hover:text-fg">
              Topics
            </Link>
            <ChevronRight className="text-muted" />
          </nav>
        }
      />
      <div className="card-grid pt-4">
        {list.map((p, i) => (
          <PostCard key={p.slug} post={p} index={i} eager={i < 3} />
        ))}
      </div>
    </div>
  )
}
