import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <section className="wrap flex flex-col items-start gap-4 pb-24 pt-40 md:pb-36 md:pt-52">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="text-4xl font-semibold tracking-[-0.025em] md:text-5xl">This page doesn’t exist</h1>
      <p className="max-w-[520px] text-lg text-fg-2">It may have moved, or the link has a typo. The articles are all still here.</p>
      <div className="flex gap-3 pt-2">
        <Link href="/articles/" className="inline-flex h-11 items-center rounded-full bg-btn px-5 text-[15px] font-medium text-btn-fg">
          Browse articles
        </Link>
        <Link href="/" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[15px] font-medium">
          Home
        </Link>
      </div>
    </section>
  )
}
