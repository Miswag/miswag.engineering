import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import "./site.css"
import "@/components/code-rain/code-rain.css"
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants"
import { ThemeProvider } from "@/components/theme-provider"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { PageEffects } from "@/components/motion/page-effects"
import { getPosts, toSummary } from "@/lib/posts"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "optional" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "optional" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Miswag Engineering", url: SITE_URL }],
  creator: "Miswag Engineering",
  publisher: "Miswag",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION, images: ["/og.png"] },
  alternates: {
    canonical: `${SITE_URL}/`,
    types: { "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }] },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
}

/** The floating header is turned off for now (Hamza, Dec 2026). Set to true to bring it back. */
const SHOW_HEADER = false

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const posts = SHOW_HEADER ? (await getPosts()).map(toSummary) : []
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-screen flex-col bg-bg font-sans text-fg antialiased">
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-btn px-4 py-2 text-btn-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          {SHOW_HEADER && <SiteHeader posts={posts} />}
          <PageEffects />
          <main id="main" className="w-full flex-1">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  )
}
