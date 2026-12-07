import Link from "next/link"
import { ViewTransition } from "react"
import { formatDate, phVars, type Placeholder, type PostSummary } from "@/lib/format"

/**
 * Cover picture. With `slug`, it is the shared element of a view transition: the same cover on the
 * article page has the same name, so it grows from the card into the article header.
 */
export function Thumb({ src, ph, eager = false, slug }: { src: string | null; ph?: Placeholder | null; eager?: boolean; slug?: string }) {
  const box = (
    <div className="thumb" data-cover={slug} style={phVars(ph)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" data-fade="" />}
    </div>
  )
  return slug ? (
    <ViewTransition name={coverName(slug)} share="morph" default="none">
      {box}
    </ViewTransition>
  ) : (
    box
  )
}

export const coverName = (slug: string) => `cover-${slug}`

export function Meta({ post }: { post: PostSummary }) {
  return (
    <div className="meta">
      <b>{post.authorName}</b>
      <i aria-hidden="true">·</i>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <i aria-hidden="true">·</i>
      <span>{post.readingMinutes} min read</span>
    </div>
  )
}

/** Grid card: cover, topic, title, two-line summary, byline. The whole card is the link. */
export function PostCard({ post, index = 0, eager = false }: { post: PostSummary; index?: number; eager?: boolean }) {
  return (
    <article className="card reveal" style={{ ["--d" as string]: `${(index % 3) * 0.08}s` }}>
      <Thumb src={post.cover} ph={post.coverPh} eager={eager} slug={post.slug} />
      <span className="kicker">{post.topicName}</span>
      <h3>
        <Link href={`/articles/${post.slug}/`} data-slug={post.slug} className="stretch">
          {post.title}
        </Link>
      </h3>
      <p className="card-desc">{post.description}</p>
      <Meta post={post} />
    </article>
  )
}

/** Compact row with a square thumbnail, for "More to read". */
export function PostRowItem({ post }: { post: PostSummary }) {
  return (
    <article className="row-item reveal">
      <Thumb src={post.cover} ph={post.coverPh} slug={post.slug} />
      <div>
        <span className="kicker">{post.topicName}</span>
        <h3>
          <Link href={`/articles/${post.slug}/`} data-slug={post.slug} className="stretch">
            {post.title}
          </Link>
        </h3>
        <Meta post={post} />
      </div>
    </article>
  )
}
