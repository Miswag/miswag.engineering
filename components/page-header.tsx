import type { ReactNode } from "react"

export function PageHeader({ title, count, lede, actions, eyebrow }: { title: string; count?: number; lede?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <section className="page-head flex flex-col gap-3.5 pb-6 md:pb-9">
      {eyebrow}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-baseline gap-4">
          <h1 className="reveal">{title}</h1>
          {count !== undefined && <span className="font-mono text-[15px] text-muted">{count}</span>}
        </div>
        {actions}
      </div>
      {lede && <div className="lede reveal" style={{ ["--d" as string]: "0.06s" }}>{lede}</div>}
    </section>
  )
}
