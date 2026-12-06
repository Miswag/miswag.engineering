/**
 * Floor code rain: classic falling columns drawn flat on a canvas, which CSS tilts away from the
 * viewer (see .code-rain-floor in code-rain.css) so the rain runs along a floor into the distance.
 * The cursor tilts and turns the floor a little.
 *
 * Each column is a slice of `text` (the newest articles, built in at build time), read top to bottom,
 * with spaces left as gaps between words.
 *
 * Framework-free: mountFloorRain(canvas, text) returns a cleanup function. Glyph colour is the
 * canvas's CSS `color`, so it follows light and dark mode. Animates only while on screen;
 * prefers-reduced-motion gets one still frame.
 */

const FALLBACK = "abcdefghijklmnopqrstuvwxyz0123456789$+-*/=<>{}[]()#&%@!?;:._|^~"
const SPACE = 255
const TRAIL = 40
const CELL = 64, FS = 52 // glyph atlas cell and font size, px
const S = 18 // glyph size on the flat canvas, px (before the tilt)

type Column = { x: number; y: number; v: number; len: number; g: Uint8Array }
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

export function mountFloorRain(canvas: HTMLCanvasElement, text = ""): () => void {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches
  const ctx = canvas.getContext("2d")!
  const host = canvas.parentElement!

  const src = text.replace(/\s+/g, " ").trim() || FALLBACK
  const chars = [...new Set(src.replace(/ /g, ""))].slice(0, 254)
  const index = new Map(chars.map((c, i) => [c, i]))
  const toGlyph = (c: string) => (c === " " ? SPACE : index.get(c) ?? SPACE)

  /** TRAIL glyphs read from a random place in the text, starting on a word. */
  function slice(): Uint8Array {
    let at = (Math.random() * src.length) | 0
    const sp = src.indexOf(" ", at)
    at = sp >= 0 && sp < src.length - 1 ? sp + 1 : 0
    const g = new Uint8Array(TRAIL)
    for (let i = 0; i < TRAIL; i++) g[i] = toGlyph(src[(at + i) % src.length])
    return g
  }

  let W = 0, H = 0, dpr = 1, ink = "", running = false, raf = 0, last = 0
  let atlas: HTMLCanvasElement | null = null
  let cols: Column[] = []
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }

  function buildAtlas() {
    const a = document.createElement("canvas")
    a.width = CELL * chars.length
    a.height = CELL
    const c = a.getContext("2d")!
    c.fillStyle = ink
    c.font = `500 ${FS}px ${getComputedStyle(canvas).fontFamily || "ui-monospace, monospace"}`
    c.textAlign = "center"
    c.textBaseline = "middle"
    chars.forEach((ch, i) => c.fillText(ch, i * CELL + CELL / 2, CELL / 2 + 2))
    atlas = a
  }
  function syncInk() {
    const c = getComputedStyle(canvas).color
    if (c !== ink) { ink = c; buildAtlas() }
  }
  function resize() {
    W = host.clientWidth
    H = host.clientHeight
    dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    const n = Math.ceil(W / (S * 0.62))
    cols = []
    for (let c = 0; c < n; c++) if (Math.random() < 0.55)
      cols.push({ x: c * S * 0.62 + S * 0.31, y: rnd(-H, H), v: rnd(40, 110), len: rnd(10, TRAIL) | 0, g: slice() })
  }

  function draw(dt: number) {
    syncInk()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    for (const col of cols) {
      col.y += col.v * dt
      if (col.y - col.len * S > H) { col.y = rnd(-60, 0); col.len = rnd(10, TRAIL) | 0; col.g = slice() }
      for (let j = 0; j < col.len; j++) {
        const y = col.y - j * S
        if (y < -S || y > H + S) continue
        const g = col.g[col.len - 1 - j] // head is the lowest glyph: the column reads top to bottom
        if (g === SPACE) continue
        ctx.globalAlpha = j === 0 ? 1 : 0.8 * Math.pow(1 - j / col.len, 1.3)
        ctx.drawImage(atlas!, g * CELL, 0, CELL, CELL, col.x - S / 2, y - S / 2, S, S)
      }
    }
    ctx.globalAlpha = 1
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3)
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3)
    canvas.style.transform = `perspective(${Math.round(H * 1.2)}px) rotateX(${50 + mouse.y * 6}deg) rotateZ(${mouse.x * -5}deg) scale(2.1, 3.4)`
  }

  function tick(now: number) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    draw(dt)
    raf = requestAnimationFrame(tick)
  }

  // the footer row sits on top of the rain, so listen on the whole section
  const area = host.parentElement ?? host
  const move = (e: PointerEvent) => {
    const b = area.getBoundingClientRect()
    mouse.tx = ((e.clientX - b.left) / b.width - 0.5) * 2
    mouse.ty = ((e.clientY - b.top) / b.height - 0.5) * 2
  }
  const leave = () => { mouse.tx = 0; mouse.ty = 0 }
  area.addEventListener("pointermove", move)
  area.addEventListener("pointerleave", leave)

  const ro = new ResizeObserver(() => { resize(); if (!running) draw(0) })
  const io = new IntersectionObserver((es) => {
    const v = es[0].isIntersecting && !RM
    if (v && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick) }
    else if (!v) { running = false; cancelAnimationFrame(raf) }
  })
  let alive = true
  const start = () => {
    if (!alive) return
    resize(); draw(0) // a full still frame first, and the only one under reduced motion
    ro.observe(host); io.observe(host)
  }
  document.fonts.ready.then(start, start)

  return () => {
    alive = false; running = false
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
    area.removeEventListener("pointermove", move)
    area.removeEventListener("pointerleave", leave)
  }
}
