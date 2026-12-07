"use client"

import Link from "next/link"
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react"
import type { PostSummary } from "@/lib/format"
import { formatDate } from "@/lib/format"
import { SearchIcon } from "@/components/icons"
import { Highlight, matches } from "@/components/highlight"

export type SearchHandle = { open: () => void }

/** Ctrl/Cmd K article search. Results are plain links, so the site's link transitions apply. */
export const SearchDialog = forwardRef<SearchHandle, { posts: PostSummary[] }>(function SearchDialog({ posts }, ref) {
  const dlg = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [q, setQ] = useState("")
  const [sel, setSel] = useState(0)
  const results = useMemo(() => posts.filter((p) => matches(p, q)).slice(0, 8), [posts, q])

  const open = () => {
    setQ("")
    setSel(0)
    dlg.current?.showModal()
    input.current?.focus()
  }
  useImperativeHandle(ref, () => ({ open }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        if (dlg.current?.open) dlg.current.close()
        else open()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <dialog
      ref={dlg}
      className="search-dlg"
      aria-label="Search articles"
      onClick={(e) => {
        if (e.target === dlg.current) dlg.current.close()
      }}
    >
      <div className="q">
        <SearchIcon size={18} />
        <label className="sr-only" htmlFor="site-search">
          Search articles
        </label>
        <input
          id="site-search"
          ref={input}
          value={q}
          autoComplete="off"
          placeholder="Search articles, tools, topics"
          onChange={(e) => {
            setQ(e.target.value)
            setSel(0)
          }}
          onKeyDown={(e) => {
            const n = results.length
            if (!n) return
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setSel((s) => (s + 1) % n)
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              setSel((s) => (s - 1 + n) % n)
            } else if (e.key === "Enter") {
              e.preventDefault()
              list.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click()
            }
          }}
        />
        <kbd className="font-mono text-[11px] text-muted">Esc</kbd>
      </div>
      <ul ref={list} role="listbox" aria-label="Results">
        {results.length === 0 ? (
          <li className="p-6 text-muted">No articles match.</li>
        ) : (
          results.map((p, i) => (
            <li key={p.slug}>
              <Link
                href={`/articles/${p.slug}/`}
                data-slug={p.slug}
                role="option"
                aria-selected={i === sel}
                onClick={() => dlg.current?.close()}
                onMouseEnter={() => setSel(i)}
              >
                <div className="thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.cover && <img src={p.cover} alt="" loading="lazy" />}
                </div>
                <span>
                  <b>
                    <Highlight text={p.title} q={q} />
                  </b>
                  <small>
                    {p.topicName} · {formatDate(p.date)}
                  </small>
                </span>
              </Link>
            </li>
          ))
        )}
      </ul>
    </dialog>
  )
})
