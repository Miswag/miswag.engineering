import Link from "next/link"
import { getPosts, getTopics, toSummary } from "@/lib/posts"
import { getSiteConfig } from "@/lib/data"
import { ArrowRight } from "@/components/icons"
import { PostCard, PostRowItem } from "@/components/cards"
import { TopicArt, topicBlurb } from "@/components/topic-art"
import { SpatialHero } from "@/components/motion/spatial-hero"

export default async function HomePage() {
  const [posts, topics, site] = await Promise.all([getPosts(), getTopics(), getSiteConfig()])
  const all = posts.map(toSummary)
  const latest = all.slice(0, 6)
  const rest = all.slice(6, 12)
  const words = `${site.title.replace(/\.$/, "")}.`.split(" ")

  return (
    <>
      <div className="stage">
        <section className="hero" aria-labelledby="hero-h">
          <p className="mb-[18px] text-[15px] font-medium text-muted">Miswag Engineering</p>
          <h1 id="hero-h">
            {words.map((w, i) => (
              <span key={i}>
                <span className="hero-word">
                  <span style={{ animationDelay: `${0.08 + i * 0.07}s` }}>{w}</span>
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="hero-sub">{site.bio}</p>
          <div className="hero-cta">
            <Link className="btn btn-solid" href="/articles/">
              Read the articles <ArrowRight size={18} />
            </Link>
            <a className="btn btn-ghost" href="#topics">
              Browse topics
            </a>
          </div>
        </section>

        <section className="wrap latest" aria-labelledby="latest-h">
          <div className="sec-head">
            <h2 id="latest-h" className="reveal">
              Latest articles
            </h2>
          </div>
          <div className="card-grid">
            {latest.map((p, i) => (
              <PostCard key={p.slug} post={p} index={i} eager={i < 3} />
            ))}
          </div>
        </section>

        <SpatialHero flyers={latest.filter((p) => p.cover).map((p) => ({ slug: p.slug, cover: p.cover!, ph: p.coverPh }))} />
      </div>

      <section className="sec wrap" id="topics" aria-labelledby="topics-h">
        <div className="sec-head">
          <h2 id="topics-h" className="reveal">
            Explore by topic
          </h2>
          <Link className="arrow-link" href="/topics/">
            All topics <ArrowRight size={16} />
          </Link>
        </div>
        <div className="topic-grid">
          {topics.slice(0, 3).map((t, i) => (
            <Link key={t.slug} href={`/topics/${t.slug}/`} className="topic-card reveal" style={{ ["--d" as string]: `${i * 0.08}s` }}>
              <TopicArt slug={t.slug} />
              <h3>{t.name}</h3>
              <p>{topicBlurb(t.slug, t.name)}</p>
              <span className="arrow-link text-sm">
                {t.count} {t.count === 1 ? "article" : "articles"} <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {rest.length > 0 && (
        <section className="sec wrap" aria-labelledby="more-h">
          <div className="sec-head">
            <h2 id="more-h" className="reveal">
              More to read
            </h2>
          </div>
          <div className="row-grid">
            {rest.map((p) => (
              <PostRowItem key={p.slug} post={p} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Link className="btn btn-ghost" href="/articles/">
              View all {all.length} articles <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}

    </>
  )
}
