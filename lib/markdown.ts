import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypeSlug from "rehype-slug"
import rehypeShiki from "@shikijs/rehype"
import rehypeStringify from "rehype-stringify"
import { visit, SKIP } from "unist-util-visit"
import { toString } from "hast-util-to-string"
import type { Root as MdRoot, Heading, Image, Paragraph } from "mdast"
import type { Root as HastRoot, Element, ElementContent } from "hast"
import { withBasePath } from "@/lib/utils"
import { placeholderFor } from "@/lib/placeholder"

function isOwnSite(href: string) {
  try {
    return new URL(href).hostname === "miswag.engineering"
  } catch {
    return false
  }
}

export interface TocItem {
  id: string
  text: string
  depth: 2 | 3
}

export interface RenderedArticle {
  html: string
  toc: TocItem[]
  imageFiles: string[]
}

/**
 * Notion exports start with the post title as an H1 (already shown in the page header), and a few
 * posts use H1 for sections. Drop the leading title and shift headings so sections start at H2.
 */
function remarkNormalizeHeadings() {
  return (tree: MdRoot) => {
    const first = tree.children[0]
    if (first && first.type === "heading" && first.depth === 1) tree.children.shift()
    let hasH1 = false
    visit(tree, "heading", (h: Heading) => {
      if (h.depth === 1) hasH1 = true
    })
    if (hasH1) {
      visit(tree, "heading", (h: Heading) => {
        h.depth = Math.min(6, h.depth + 1) as Heading["depth"]
      })
    }
  }
}

/** Resolve relative image paths against the post folder, and record which files the body uses. */
function remarkImages(directory: string, used: string[]) {
  return () => (tree: MdRoot) => {
    visit(tree, "image", (img: Image) => {
      const src = img.url
      if (/^(https?:)?\/\//.test(src) || src.startsWith("/")) return
      const decoded = decodeURI(src)
      used.push(decoded.split("/").pop() || decoded)
      img.url = withBasePath(`/data/${directory}/${src}`)
    })
  }
}

const isFilenameAlt = (alt: string) => !alt.trim() || /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(alt.trim())

function el(tagName: string, properties: Element["properties"], children: ElementContent[] = []): Element {
  return { type: "element", tagName, properties, children }
}

const COPY_ICON: Element = el(
  "svg",
  { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", ariaHidden: "true" },
  [
    el("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    el("path", { d: "M5 15V6a2 2 0 0 1 2-2h8" }),
  ],
)

/** Figures, table wrappers, link targets, heading anchors, lazy images. Collects the table of contents. */
function rehypeArticle(toc: TocItem[]) {
  return () => (tree: HastRoot) => {
    let figureNo = 0
    visit(tree, "element", (node: Element, index, parent) => {
      if (!parent || index === undefined) return

      // A paragraph that only holds an image becomes a numbered figure (when the alt text is a real caption).
      if (node.tagName === "p") {
        const kids = node.children.filter((c) => !(c.type === "text" && !c.value.trim()))
        if (kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "img") {
          const img = kids[0]
          const alt = String(img.properties.alt || "")
          const children: ElementContent[] = [img]
          if (!isFilenameAlt(alt)) {
            figureNo += 1
            children.push(el("figcaption", {}, [el("b", {}, [{ type: "text", value: `Figure ${figureNo}.` }]), { type: "text", value: ` ${alt}` }]))
          } else {
            img.properties.alt = ""
          }
          parent.children[index] = el("figure", {}, children)
          return SKIP
        }
      }

      if (node.tagName === "img") {
        node.properties.loading = "lazy"
        node.properties.decoding = "async"
      }

      if (node.tagName === "table") {
        parent.children[index] = el("div", { className: ["table-wrap"] }, [node])
        return SKIP
      }

      if (node.tagName === "a") {
        const href = String(node.properties.href || "")
        if (/^https?:\/\//.test(href) && !isOwnSite(href)) {
          node.properties.target = "_blank"
          node.properties.rel = ["noopener", "noreferrer"]
        }
      }

      if ((node.tagName === "h2" || node.tagName === "h3") && node.properties.id) {
        const id = String(node.properties.id)
        toc.push({ id, text: toString(node).trim(), depth: node.tagName === "h2" ? 2 : 3 })
        node.children.push(
          el("a", { href: `#${id}`, className: ["heading-anchor"], ariaLabel: "Link to this section" }, [{ type: "text", value: "#" }]),
        )
      }

      // Shiki output: wrap <pre> in a block with a language label and a copy button.
      const preClass = node.tagName === "pre" ? [node.properties.className, node.properties.class].flat().join(" ") : ""
      if (node.tagName === "pre" && preClass.includes("shiki")) {
        const lang = String(node.properties.dataLanguage || "")
        const label = !lang || lang === "text" || lang === "plaintext" ? "code" : lang
        node.properties.tabIndex = 0
        parent.children[index] = el("div", { className: ["code-block"] }, [
          el("div", { className: ["code-block__bar"] }, [
            el("span", {}, [{ type: "text", value: label }]),
            el("button", { type: "button", className: ["code-block__copy"], dataCopyCode: "", ariaLabel: "Copy code" }, [
              COPY_ICON,
              el("span", { dataCopyLabel: "" }, [{ type: "text", value: "Copy" }]),
            ]),
          ]),
          node,
        ])
        return SKIP
      }
    })
  }
}

/**
 * Gives each local article image its real width and height (so the page does not jump as it loads)
 * and, inside a figure, a frame painted with its blurred preview that the image fades in over.
 */
function rehypeImagePlaceholders(directory: string) {
  const prefix = withBasePath(`/data/${directory}/`)
  return () => async (tree: HastRoot) => {
    const jobs: { node: Element; parent: Element | HastRoot; file: string }[] = []
    visit(tree, "element", (node: Element, _i, parent) => {
      const src = String(node.properties.src || "")
      if (node.tagName !== "img" || !parent || !src.startsWith(prefix)) return
      jobs.push({ node, parent: parent as Element | HastRoot, file: decodeURI(src.slice(prefix.length)) })
    })
    await Promise.all(
      jobs.map(async ({ node, parent, file }) => {
        const ph = await placeholderFor(directory, file)
        if (!ph) return
        if (ph.w && ph.h) {
          node.properties.width = ph.w
          node.properties.height = ph.h
        }
        node.properties.dataFade = ""
        if (parent.type === "element" && parent.tagName === "figure") {
          const at = parent.children.indexOf(node)
          parent.children[at] = el("span", { className: ["img-ph"], style: `--ph:url(${ph.blur});--ph-color:${ph.color}` }, [node])
        }
      }),
    )
  }
}

const LANG_ALIASES: Record<string, string> = { env: "dotenv", sh: "bash", shell: "bash", js: "javascript", ts: "typescript", py: "python" }

export async function renderArticle(markdown: string, directory: string): Promise<RenderedArticle> {
  const toc: TocItem[] = []
  const imageFiles: string[] = []
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkNormalizeHeadings)
    .use(remarkImages(directory, imageFiles))
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeShiki, {
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: "light",
      defaultLanguage: "text",
      fallbackLanguage: "text",
      langAlias: LANG_ALIASES,
      // A few github-light colours fall just under 4.5:1 on our code background; darken them slightly.
      colorReplacements: {
        "github-light": { "#d73a49": "#c3283a", "#e36209": "#b35000", "#22863a": "#1a7f37", "#6a737d": "#5f6672" },
      },
      transformers: [
        {
          pre(node) {
            node.properties.dataLanguage = this.options.lang
          },
        },
      ],
    })
    .use(rehypeArticle(toc))
    .use(rehypeImagePlaceholders(directory))
    .use(rehypeStringify)
    .process(markdown)
  return { html: String(file), toc, imageFiles }
}
