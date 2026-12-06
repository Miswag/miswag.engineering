import { withBasePath } from "@/lib/utils"

/** Endorsed lockup: the Miswag wordmark, a thin rule, and ENGINEERING in Geist Mono, with a red cursor underscore. */
export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const h = size === "lg" ? 28 : size === "sm" ? 20 : 24
  const tag = size === "lg" ? "text-[15px]" : size === "sm" ? "text-[11px]" : "text-[13px]"
  return (
    <span className="logo inline-flex items-center gap-3" aria-label="Miswag Engineering" role="img">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo-wordmark" src={withBasePath("/logo.png")} alt="" width={Math.round((h * 800) / 227)} height={h} style={{ height: h, width: "auto" }} />
      <span aria-hidden="true" className="logo-rule" style={{ height: Math.round(h * 1.05) }} />
      <span aria-hidden="true" className={`logo-tag ${tag} pt-[2px] font-mono font-medium uppercase leading-none tracking-[0.2em] text-fg`}>
        Engineering<span className="logo-cursor">_</span>
      </span>
    </span>
  )
}
