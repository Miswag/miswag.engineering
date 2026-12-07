// Build-time image placeholders (Node only). Each picture gets its dominant colour, a tiny blurred
// preview inlined as a data URL, and its real size, so the page can reserve space and show something
// soft while the full image loads.
import path from "node:path"
import sharp from "sharp"
import type { Placeholder } from "@/lib/format"

const cache = new Map<string, Promise<Placeholder | null>>()

async function make(abs: string): Promise<Placeholder | null> {
  try {
    const img = sharp(abs)
    const [{ width = 0, height = 0 }, stats, tiny] = await Promise.all([
      img.metadata(),
      img.clone().stats(),
      img.clone().resize(24, 24, { fit: "inside" }).webp({ quality: 45 }).toBuffer(),
    ])
    const { r, g, b } = stats.dominant
    const hex = (n: number) => n.toString(16).padStart(2, "0")
    return { color: `#${hex(r)}${hex(g)}${hex(b)}`, blur: `data:image/webp;base64,${tiny.toString("base64")}`, w: width, h: height }
  } catch {
    return null
  }
}

/** Placeholder for a file inside `public/data/<directory>/`. */
export function placeholderFor(directory: string, file: string): Promise<Placeholder | null> {
  const abs = path.join(process.cwd(), "public", "data", directory, file)
  let p = cache.get(abs)
  if (!p) {
    p = make(abs)
    cache.set(abs, p)
  }
  return p
}
