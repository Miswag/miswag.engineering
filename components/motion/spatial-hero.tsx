"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { motionOff } from "./motion"
import type { Placeholder } from "@/lib/format"

export type Flyer = { slug: string; cover: string; ph?: Placeholder | null }

/** Where each cover starts, around the hero. `b` = a big card below the buttons, kept near its grid column. */
type Start =
  | { b: true; dx: number; top: number; sc: number; rx: number; ry: number; rz: number; d: number }
  | { b?: false; x: number; y: number; w: number; rx: number; ry: number; rz: number; d: number }

const DESKTOP: Start[] = [
  { b: true, dx: -0.035, top: 0.73, sc: 1.06, rx: 8, ry: 18, rz: -2.5, d: 14 },
  { b: true, dx: 0, top: 0.79, sc: 1.08, rx: 16, ry: 0, rz: 0, d: 8 },
  { b: true, dx: 0.035, top: 0.71, sc: 1.06, rx: 8, ry: -18, rz: 2.5, d: 14 },
  { x: 0.13, y: 0.17, w: 0.12, rx: 6, ry: 14, rz: -5, d: 34 },
  { x: 0.87, y: 0.15, w: 0.13, rx: 6, ry: -14, rz: 4, d: 34 },
  { x: 0.04, y: 0.5, w: 0.17, rx: 0, ry: 30, rz: -3, d: 26 },
]
// Phones: a single cover, just under the buttons, that glides into the first Latest card.
const MOBILE: Start[] = [{ b: true, dx: 0, top: 0, sc: 0.94, rx: 14, ry: 0, rz: 0, d: 6 }]

type Live = {
  el: HTMLElement
  slot: HTMLElement
  t: { x: number; y: number; w: number; h: number }
  s: { x: number; y: number; sc: number; rx: number; ry: number; rz: number }
  d: number
  land: number
  cur: number
  i: number
  /** The transform last drawn, so a click can hand it over to the grid card (see handoff). */
  last: string
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
// Smooth in and out, so a cover leaves its spot gently and settles softly into its slot.
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

/**
 * The newest covers float in 3D around the hero headline and glide into their slots in the
 * "Latest articles" grid as the page scrolls. Rendered inside `.stage`, which holds the hero
 * and the grid; each flyer is matched to the grid card with the same index.
 */
export function SpatialHero({ flyers }: { flyers: Flyer[] }) {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = layer.current!.parentElement!
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let live: Live[] = []
    let raf = 0
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

    const layout = () => {
      // A late call (fonts loading, a resize) can land after navigating away.
      if (!layer.current) return
      const sr = stage.getBoundingClientRect()
      const hero = stage.querySelector<HTMLElement>(".hero")!.getBoundingClientRect()
      const cta = stage.querySelector<HTMLElement>(".hero-cta")!.getBoundingClientRect()
      const W = hero.width, H = hero.height, mob = innerWidth < 760
      const starts = mob ? MOBILE : DESKTOP
      const slots = [...stage.querySelectorAll<HTMLElement>(".latest .card .thumb")]
      const els = [...layer.current!.querySelectorAll<HTMLElement>(".flyer")]
      live = []
      els.forEach((el, i) => {
        const s = starts[i], slot = slots[i]
        if (!slot) return
        if (!s) {
          el.style.display = "none"
          slot.classList.add("landed")
          return
        }
        el.style.display = ""
        const r = slot.getBoundingClientRect()
        const t = { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2, w: r.width, h: r.height }
        el.style.width = `${t.w}px`
        el.style.height = `${t.h}px`
        let x: number, y: number, sc: number
        if (s.b) {
          sc = s.sc
          x = t.x + s.dx * W
          y = Math.max(H * s.top, cta.bottom - sr.top + (mob ? 36 : 56)) + (t.h * sc) / 2
        } else {
          sc = (s.w * W) / t.w
          x = s.x * W
          y = s.y * H
        }
        const land = Math.max(1, r.top + scrollY - innerHeight * 0.6)
        live.push({ el, slot, t, s: { x, y, sc, rx: s.rx, ry: s.ry, rz: s.rz }, d: s.d, land, cur: clamp(scrollY / land, 0, 1), i, last: "" })
      })
    }

    let frozen = false
    let prev = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      // Smoothing is time-based, so it feels the same at 60, 90 or 120 Hz.
      const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 1 / 60
      prev = now
      if (frozen) return
      const still = motionOff()
      const follow = 1 - Math.exp(-dt * 7), drift = 1 - Math.exp(-dt * 3)
      mouse.x += (mouse.tx - mouse.x) * drift
      mouse.y += (mouse.ty - mouse.y) * drift
      for (const f of live) {
        const p = clamp(scrollY / f.land, 0, 1)
        f.cur += (p - f.cur) * follow
        if (Math.abs(p - f.cur) < 0.0005) f.cur = p
        const e = ease(f.cur), k = 1 - e, { s, t } = f
        const bob = still ? 0 : Math.sin((now / 1000) * 0.9 + f.i * 1.7) * 7 * k
        const mx = still ? 0 : mouse.x, my = still ? 0 : mouse.y
        const x = lerp(s.x, t.x, e) + mx * f.d * k
        const y = lerp(s.y, t.y, e) + my * f.d * k + bob
        const sc = lerp(s.sc, 1, e)
        const turn =
          `perspective(1400px) rotateX(${(s.rx * k - my * 4 * k).toFixed(2)}deg) rotateY(${(s.ry * k + mx * 5 * k).toFixed(2)}deg) ` +
          `rotateZ(${(s.rz * k).toFixed(2)}deg) scale(${sc.toFixed(4)})`
        f.el.style.transform = `translate3d(${(x - t.w / 2).toFixed(1)}px,${(y - t.h / 2).toFixed(1)}px,0) ${turn}`
        f.last = `translate3d(${(x - t.x).toFixed(1)}px,${(y - t.y).toFixed(1)}px,0) ${turn}`
        f.el.style.setProperty("--k", k.toFixed(3))
        const landed = e > 0.998
        f.el.style.visibility = landed ? "hidden" : ""
        f.slot.classList.toggle("landed", landed)
      }
    }

    /*
     * The grid card's cover is the one that morphs into the article header (it carries the
     * <ViewTransition> name). If its flyer is still in the air when a reader clicks, move the
     * card's cover to exactly where the flyer is and hide the flyer, so the morph starts from
     * the picture the reader actually clicked.
     */
    let restore = 0
    const handoff = (e: MouseEvent) => {
      const slug = (e.target as Element).closest<HTMLElement>("[data-slug]")?.dataset.slug
      const f = slug && live.find((x) => x.el.dataset.slug === slug)
      if (!f || f.el.style.visibility === "hidden") return
      frozen = true
      f.slot.style.transform = f.last
      f.slot.style.zIndex = "4"
      f.slot.classList.add("landed")
      f.el.style.visibility = "hidden"
      // If no navigation follows (a modified click, say), put things back.
      clearTimeout(restore)
      restore = window.setTimeout(() => {
        f.slot.style.transform = ""
        f.slot.style.zIndex = ""
        frozen = false
      }, 2500)
    }

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / innerWidth - 0.5) * 2
      mouse.ty = (e.clientY / innerHeight - 0.5) * 2
    }
    let rt = 0
    let lastW = innerWidth
    const onResize = () => {
      clearTimeout(rt)
      rt = window.setTimeout(layout, 120)
    }
    // Phones resize the viewport's height as the address bar shows and hides while scrolling;
    // re-laying out then makes the covers jump, so only a width change counts.
    const onWinResize = () => {
      if (innerWidth === lastW) return
      lastW = innerWidth
      onResize()
    }

    stage.classList.add("flying")
    layout()
    document.fonts?.ready.then(layout)
    requestAnimationFrame(() => stage.classList.add("ready"))
    raf = requestAnimationFrame(tick)
    stage.addEventListener("click", handoff, true)
    addEventListener("pointermove", onMove)
    addEventListener("resize", onWinResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(stage)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      clearTimeout(restore)
      stage.removeEventListener("click", handoff, true)
      ro.disconnect()
      removeEventListener("pointermove", onMove)
      removeEventListener("resize", onWinResize)
      stage.classList.remove("flying", "ready")
    }
  }, [])

  return (
    <div className="flyers" ref={layer} aria-hidden="true">
      {flyers.map((f) => (
        <Link
          key={f.slug}
          className="flyer"
          tabIndex={-1}
          href={`/articles/${f.slug}/`}
          data-slug={f.slug}
          style={f.ph ? { backgroundColor: f.ph.color, backgroundImage: `url(${f.ph.blur})` } : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.cover} alt="" data-fade="" />
        </Link>
      ))}
    </div>
  )
}
