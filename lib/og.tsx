import { ImageResponse } from "next/og"
import fs from "fs/promises"
import path from "path"

const root = process.cwd()
const read = (...p: string[]) => fs.readFile(path.join(root, ...p))

/** 1200×630 share image in the blog's dark style: logo lockup, title, byline. */
export async function shareImage({ title, meta }: { title: string; meta?: string }) {
  const [semibold, regular, mono, logo] = await Promise.all([
    read("assets/fonts/Geist-SemiBold.ttf"),
    read("assets/fonts/Geist-Regular.ttf"),
    read("assets/fonts/GeistMono-Medium.ttf"),
    read("assets/logo-white.png"),
  ])
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`
  const size = title.length > 90 ? 56 : title.length > 60 ? 64 : 76
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b0b0c", padding: "72px 80px", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={176} height={50} alt="" />
          <div style={{ width: 2, height: 54, background: "#3a3a40" }} />
          <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 28, letterSpacing: "0.2em", color: "#f2f2f3", paddingTop: 4 }}>
            ENGINEERING<span style={{ color: "#FF5A5F" }}>_</span>
          </div>
        </div>
        {/* Words are laid out one by one: Satori spaces Geist's word gaps unevenly otherwise. */}
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: size, lineHeight: 1.12, fontWeight: 600, color: "#f2f2f3", maxWidth: 1000 }}>
          {title.split(/\s+/).map((w, i) => (
            <span key={i} style={{ marginRight: "0.26em" }}>
              {w}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 28, color: "#9c9ca4" }}>
          {(meta || "miswag.engineering").split(/\s+/).map((w, i) => (
            <span key={i} style={{ marginRight: "0.26em" }}>
              {w}
            </span>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  )
}
