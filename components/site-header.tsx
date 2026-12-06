"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { Logo } from "@/components/logo"
import { MenuIcon, CloseIcon, SearchIcon } from "@/components/icons"
import { SearchDialog, type SearchHandle } from "@/components/search-dialog"
import { withViewTransition } from "@/components/motion/motion"
import type { PostSummary } from "@/lib/format"

const NAV = [
  { href: "/articles/", label: "Articles" },
  { href: "/topics/", label: "Topics" },
]

const isActive = (pathname: string, href: string) => pathname.startsWith(href)
const isArticle = (pathname: string) => /^\/articles\/[^/]+\/?$/.test(pathname)

/** Floating pill nav: links, Ctrl/Cmd K search, theme, mobile sheet, reading progress. */
export function SiteHeader({ posts }: { posts: PostSummary[] }) {
  const pathname = usePathname() || "/"
  const [open, setOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const search = useRef<SearchHandle>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => setOpen(false), [pathname])

  // Reading progress on article pages.
  useEffect(() => {
    const el = bar.current
    if (!el) return
    if (!isArticle(pathname)) {
      el.style.transform = "scaleX(0)"
      return
    }
    const onScroll = () => {
      const body = document.querySelector<HTMLElement>(".prose-mw")
      if (!body) return
      const r = body.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (innerHeight * 0.3 - r.top) / (r.height - innerHeight * 0.4)))
      el.style.transform = `scaleX(${p})`
    }
    onScroll()
    addEventListener("scroll", onScroll, { passive: true })
    return () => removeEventListener("scroll", onScroll)
  }, [pathname])

  return (
    <>
      <header className={`nav${open ? " open" : ""}`}>
        <div className="nav-row">
          <Link href="/" aria-label="Miswag Engineering home" className="flex flex-none items-center">
            <Logo />
          </Link>
          <nav aria-label="Main" className="nav-links">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isActive(pathname, n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="nav-tools">
            <button type="button" className="nav-search" aria-label="Search articles" onClick={() => search.current?.open()}>
              <SearchIcon size={16} />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
              onClick={() =>
                withViewTransition(() => {
                  const next = resolvedTheme === "dark" ? "light" : "dark"
                  // Apply the class now so the transition's "after" snapshot has the new theme.
                  document.documentElement.classList.toggle("dark", next === "dark")
                  document.documentElement.style.colorScheme = next
                  setTheme(next)
                })
              }
            >
              {/* Both icons render on the server; CSS picks one, so there is no flash or hydration mismatch. */}
              <svg className="hidden dark:block" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
              <svg className="block dark:hidden" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-btn nav-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
        <div className="nav-sheet">
          <div>
            <nav id="mobile-nav" aria-label="Main">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} aria-current={isActive(pathname, n.href) ? "page" : undefined} tabIndex={open ? 0 : -1}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
        <div className="nav-progress" ref={bar} aria-hidden="true" />
      </header>
      <SearchDialog ref={search} posts={posts} />
    </>
  )
}
