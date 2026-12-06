"use client"

import { useEffect, useState } from "react"
import type { TocItem } from "@/lib/markdown"
import { LinkIcon } from "@/components/icons"

/** Wires up the copy buttons that the Markdown pipeline renders on code blocks. */
export function CodeCopy() {
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy-code]")
      if (!btn) return
      const code = btn.closest(".code-block")?.querySelector("pre")?.innerText ?? ""
      try {
        await navigator.clipboard.writeText(code)
        const label = btn.querySelector("[data-copy-label]")
        if (label) {
          label.textContent = "Copied"
          setTimeout(() => (label.textContent = "Copy"), 1600)
        }
      } catch {
        /* clipboard blocked: leave the button as is */
      }
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])
  return null
}

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href.split("#")[0])
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        } catch {
          /* ignore */
        }
      }}
      className="pill-btn"
    >
      <LinkIcon />
      <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  )
}

/** Sticky "On this page" list that highlights the section in view. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id)
  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x)
    if (!headings.length) return
    const onScroll = () => {
      let current = headings[0].id
      for (const h of headings) {
        if (h.getBoundingClientRect().top < 120) current = h.id
        else break
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [items])

  return (
    <ul className="flex flex-col text-sm leading-[1.45]">
      {items.map((i) => {
        const on = i.id === active
        return (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={on ? "location" : undefined}
              className={`block border-s-2 py-1.5 transition-colors ${i.depth === 3 ? "ps-7" : "ps-3.5"} ${
                on ? "border-accent font-semibold text-fg" : "border-line text-muted hover:text-fg"
              }`}
            >
              {i.text}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
