import { shareImage } from "@/lib/og"

export const dynamic = "force-static"

export async function GET() {
  return shareImage({ title: "Notes from the engineers building Miswag", meta: "miswag.engineering" })
}
