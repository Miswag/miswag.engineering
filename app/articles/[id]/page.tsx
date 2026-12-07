import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import { getArticleContent } from "@/lib/data"
import { getPost, getPosts, formatDate, toSummary } from "@/lib/posts"
import { ViewTransition } from "react"
import { PostCard, coverName } from "@/components/cards"
import { phVars } from "@/lib/format"
import { renderArticle } from "@/lib/markdown"
import { SITE_URL, SITE_NAME } from "@/lib/constants"
import { ArrowLeft, ArrowRight, ArrowUp, ChevronRight, RssIcon } from "@/components/icons"
import { CodeCopy, CopyLinkButton, TableOfContents } from "@/components/article-client"
import { withBasePath } from "@/lib/utils"

interface ArticlePageProps {
  params: Promise<{ id: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  const posts = await getPosts()
  return posts.map((p) => ({ id: p.slug }))
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { id } = await params
  const post = await getPost(id)
  if (!post) return { title: "Article not found" }
  const url = `${SITE_URL}/articles/${post.slug}/`
  const image = `${SITE_URL}/og/${post.slug}.png`
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    authors: post.author ? [{ name: post.author }] : undefined,
    openGraph: {
      type: "article",
      locale: "en_US",
      url,
      siteName: SITE_NAME,
      title: post.title,
      description: post.description,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
      publishedTime: post.date,
      authors: post.author ? [post.author] : undefined,
      tags: post.keywords,
      section: post.topic?.name,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image] },
    alternates: { canonical: url },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params
  const posts = await getPosts()
  const index = posts.findIndex((p) => p.slug === id)
  if (index === -1) notFound()
  const post = posts[index]
  const more = [...posts.filter((p) => p !== post && p.topic?.slug === post.topic?.slug), ...posts.filter((p) => p.topic?.slug !== post.topic?.slug)]
    .slice(0, 3)
    .map(toSummary)

  const markdown = await getArticleContent(post.directory)
  const rendered = await renderArticle(markdown, post.directory)
  const { toc } = rendered
  // The cover is always shown in the header (cards morph into it). If the body opens with the
  // same picture, drop that first copy so it isn't shown twice in a row.
  let html = rendered.html
  if (post.coverFile) {
    const fig = /^\s*(<p>\s*)?<figure[\s\S]*?<\/figure>(\s*<\/p>)?/.exec(html)
    const file = post.coverFile
    if (fig && (fig[0].includes(file) || fig[0].includes(encodeURI(file)))) html = html.slice(fig[0].length)
  }

  const url = `${SITE_URL}/articles/${post.slug}/`
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      image: `${SITE_URL}/og/${post.slug}.png`,
      datePublished: post.date,
      dateModified: post.date,
      author: post.author ? { "@type": "Person", name: post.author } : undefined,
      publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-192x192.png` } },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      keywords: post.keywords.join(", "),
      articleSection: post.topic?.name,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Articles", item: `${SITE_URL}/articles/` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <CodeCopy />

      <header className="post-head">
        <Link href="/articles/" className="back">
          <ArrowLeft /> All articles
        </Link>
        <h1>{post.title}</h1>
        <p className="dek">{post.description}</p>
        <div className="meta">
          {post.author && (
            <>
              <b>{post.author}</b>
              <i aria-hidden="true">·</i>
            </>
          )}
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <i aria-hidden="true">·</i>
          <span>{post.readingMinutes} min read</span>
          {post.topic && (
            <>
              <i aria-hidden="true">·</i>
              <Link href={`/topics/${post.topic.slug}/`} className="hover:text-fg hover:underline">
                {post.topic.name}
              </Link>
            </>
          )}
        </div>
      </header>

      {post.cover && (
        <div className="post-cover">
          <ViewTransition name={coverName(post.slug)} share="morph" default="none">
            <div className="thumb" style={phVars(post.coverPh)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover} alt="" width={1600} height={800} fetchPriority="high" data-fade="" />
            </div>
          </ViewTransition>
        </div>
      )}

      <div className="post-body">
        <aside aria-label="On this page" className="post-aside">
          {toc.length > 0 && (
            <>
              <h2 className="mb-2.5 font-mono text-xs font-medium text-muted">On this page</h2>
              <TableOfContents items={toc} />
            </>
          )}
        </aside>

        <article className="min-w-0">
          {toc.length > 2 && (
            <details className="group mb-7 rounded-xl border border-line bg-surface min-[1101px]:hidden">
              <summary className="flex h-12 cursor-pointer list-none items-center justify-between px-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                On this page
                <ChevronRight className="rotate-90 transition-transform group-open:-rotate-90" size={16} />
              </summary>
              <ul className="flex flex-col gap-1 px-4 pb-4 text-sm">
                {toc.map((t) => (
                  <li key={t.id} className={t.depth === 3 ? "ps-4" : ""}>
                    <a href={`#${t.id}`} className="block py-1 text-fg-2 hover:text-fg">
                      {t.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="prose-mw" dangerouslySetInnerHTML={{ __html: html }} />

          {post.keywords.length > 0 && (
            <ul className="tag-cloud pt-3" aria-label="Tags">
              {post.keywords.map((k) => (
                <li key={k} className="list-none">
                  <Link href={`/articles/?q=${encodeURIComponent(k)}`} className="!bg-chip">
                    {k}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <aside aria-label="Article actions" className="post-aside flex flex-col items-start gap-2.5">
          <CopyLinkButton />
          <a href="#main" className="pill-btn">
            <ArrowUp /> Back to top
          </a>
          <a href={withBasePath("/feed.xml")} className="pill-btn">
            <RssIcon size={15} /> RSS feed
          </a>
        </aside>
      </div>

      <section className="sec wrap" aria-labelledby="keep-reading">
        <div className="sec-head">
          <h2 id="keep-reading" className="reveal">
            Keep reading
          </h2>
          <Link className="arrow-link" href="/articles/">
            All articles <ArrowRight size={16} />
          </Link>
        </div>
        <div className="card-grid">
          {more.map((p, i) => (
            <PostCard key={p.slug} post={p} index={i} />
          ))}
        </div>
      </section>
    </>
  )
}
