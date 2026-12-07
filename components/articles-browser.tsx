"use client"

import Link from "next/link"
import { startTransition, useEffect, useMemo, useRef, useState } from "react"
import type { PostSummary } from "@/lib/format"
import { Meta, Thumb } from "@/components/cards"
import { Highlight, matches } from "@/components/highlight"

/** Filterable archive, grouped by year. Topic changes animate with view transitions. */
export function ArticlesBrowser({ posts, topics }: { posts: PostSummary[]; topics: { slug: string; name: string; count: number }[] }) {
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useState("all")
  const inputRef = useRef<HTMLInputElement>(null)

  // Support /articles/?q=…&topic=… links (tags on posts and on the home page).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const q = params.get("q")
    const t = params.get("topic")
    if (q) setQuery(q)
    if (t && topics.some((x) => x.slug === t)) setTopic(t)
  }, [topics])

  // Press "/" to filter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) && !el.isContentEditable) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const filtered = useMemo(() => posts.filter((p) => (topic === "all" || p.topicSlug === topic) && matches(p, query)), [posts, query, topic])
  const groups = useMemo(() => {
    const out: { year: number; items: PostSummary[] }[] = []
    for (const p of filtered) {
      const last = out[out.length - 1]
      if (last && last.year === p.year) last.items.push(p)
      else out.push({ year: p.year, items: [p] })
    }
    return out
  }, [filtered])

  const chips = [{ slug: "all", name: "All", count: posts.length }, ...topics]
  // A transition, so the covers glide to their new places through their <ViewTransition>s.
  const pick = (slug: string) => startTransition(() => setTopic(slug))

  return (
    <>
      <div className="filters" role="search">
        <label className="sr-only" htmlFor="filter">
          Filter articles
        </label>
        <input id="filter" ref={inputRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by title, tool or author" />
        <div className="seg" role="group" aria-label="Topic">
          {chips.map((c) => (
            <button key={c.slug} type="button" aria-pressed={topic === c.slug} onClick={() => pick(c.slug)}>
              {c.name}
              <sup>{c.count}</sup>
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"} shown
      </p>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-3 border-t border-line py-12">
          <p className="text-lg font-semibold">Nothing matches “{query}”.</p>
          <p className="text-muted">Try a tool name like Redis or OpenMetadata, or look across all topics.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setTopic("all")
            }}
            className="btn btn-solid mt-1 h-11"
          >
            Clear filters
          </button>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.year} className="year-group" aria-label={String(g.year)}>
            <h2>{g.year}</h2>
            <div>
              {g.items.map((p) => (
                <article key={p.slug} className="list-row">
                  <div>
                    <span className="kicker">{p.topicName}</span>
                    <h3>
                      <Link href={`/articles/${p.slug}/`} data-slug={p.slug} className="stretch">
                        <Highlight text={p.title} q={query} />
                      </Link>
                    </h3>
                    <p className="card-desc">
                      <Highlight text={p.description} q={query} />
                    </p>
                    <Meta post={p} />
                  </div>
                  <Thumb src={p.cover} ph={p.coverPh} slug={p.slug} />
                </article>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  )
}
