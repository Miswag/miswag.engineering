import { getPosts, formatDate } from "@/lib/posts"
import { shareImage } from "@/lib/og"

export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: `${p.slug}.png` }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = (await getPosts()).find((p) => `${p.slug}.png` === slug)
  if (!post) return new Response("Not found", { status: 404 })
  const meta = [post.author, post.topic?.name, formatDate(post.date)].filter(Boolean).join(" · ")
  return shareImage({ title: post.title, meta })
}
