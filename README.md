# Miswag Engineering Blog

The official engineering blog for [Miswag](https://miswag.com/en/), built with Next.js and deployed as a static site on GitHub Pages at [miswag.engineering](https://miswag.engineering).

## Features

- Articles written in Notion, exported as Markdown, rendered to HTML at build time (no Markdown or highlighter JavaScript in the browser)
- Code highlighting with Shiki in light and dark colours, a language label and a copy button on every block
- Light and dark themes that follow the system, with a toggle in the floating pill nav
- Ctrl/Cmd K search over every article from any page
- Geist and Geist Mono throughout
- Home page in the style of a modern engineering blog: the six newest covers float in 3D around the headline and glide into the Latest grid as you scroll (`components/motion/spatial-hero.tsx`), then topics, more to read, the tools we write about and an RSS card
- Smooth page changes with the View Transitions API: a clicked cover grows into the article's header image (`components/motion/page-effects.tsx`); sections fade up as they scroll into view
- Motion is on for everyone; `prefers-reduced-motion` turns it off
- Article pages with a large cover, a reading progress line under the nav, a table of contents, reading time, numbered figure captions, clickable tags, an author byline and three related posts
- All Articles page rendered as static HTML, grouped by year, with a filter box and animated topic filters
- Topic pages (a topic with no articles yet, like AI Engineering, stays hidden until its first article)
- RSS feed at `/feed.xml`, sitemap, robots.txt, and a 1200 × 630 share image generated for every post
- Code rain behind the copyright line: characters from the five newest articles (taken at build time in `lib/rain-text.ts`) fall along a floor that tilts away into the distance (`components/code-rain/`)
- Fully static export, served by GitHub Pages

## Project structure

```
miswag.engineering/
├── app/
│   ├── page.tsx                # Home
│   ├── articles/page.tsx       # All articles
│   ├── articles/[id]/page.tsx  # Article
│   ├── topics/                 # Topic index and topic pages
│   ├── feed.xml/route.ts       # RSS feed
│   ├── og/[slug]/route.tsx     # Per-post share images (/og/<slug>.png)
│   ├── og.png/route.tsx        # Site share image
│   ├── sitemap.ts, robots.ts
│   ├── layout.tsx              # Fonts, theme, header, footer
│   └── globals.css             # Design tokens (light/dark) and article typography
├── components/                 # Header, footer, logo, post list, article helpers
├── lib/
│   ├── data.ts                 # Reads the JSON and Markdown in public/
│   ├── posts.ts                # Joins articles with topics, reading time
│   ├── markdown.ts             # Markdown → HTML pipeline (remark, rehype, Shiki)
│   ├── format.ts               # Date helpers safe for client components
│   └── og.tsx                  # Share image template
├── assets/fonts/               # Geist TTFs used only for share images (OFL)
├── public/
│   ├── content/                # site.json (home headline), articles.json, categories.json, footer.json
│   ├── data/<article>/         # index.md and its images
│   └── logo.png (Miswag wordmark), icon.svg, favicons
└── .github/workflows/deploy.yml
```

## Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Adding Content

### Adding a New Article

1. **Write your article in Notion** and export it as Markdown.

2. **Create the article directory** under `public/data/`:

   ```bash
   mkdir public/data/my-new-article
   ```

3. **Move the exported files:**
   - Rename the exported `.md` file to `index.md`.
   - Move `index.md` and any images folder into `public/data/my-new-article/`.

4. **Add a cover image** (strongly recommended: covers are the home page hero, the cards and the top of the post). Keep it under about 300 KB; WebP or JPEG at 1600 px wide works well:

   ```
   public/data/my-new-article/cover.png
   ```

5. **Register the article** in `public/content/articles.json`:

   ```json
   {
     "article_id": "my-new-article",
     "article_title": "My Article Title",
     "author_name": "Full Name",
     "category_id": 1,
     "article_created_at": "2026-01-15",
     "article_keywords": ["keyword1", "keyword2"],
     "article_description": "Brief description of the article.",
     "article_directory": "my-new-article",
     "featured_image": "cover.png"
   }
   ```

   > `author_name` is shown as a plain byline (no author pages). Use `categories.json` for the `category_id`; add a new entry if needed.
   > Dates must be `YYYY-MM-DD`; the build fails on anything else. File names are case-sensitive in production, so `featured_image` must match the file exactly.

### How Markdown is handled

- A leading `# Title` line is dropped (the page header already shows the title). If a post uses `#` for sections, every heading moves down one level.
- An image on its own line becomes a figure. If its alt text is a real caption (not a file name), it gets a numbered caption: `![Page load timeline](timeline.png)` → "Figure 1. Page load timeline".
- Relative image paths resolve against the post folder, so Notion exports work as they are.
- Fenced code blocks need a language (```` ```python ````) to be highlighted; without one they render as plain text.
- Only external links open in a new tab.

### Adding a New Category

Add a new entry to `public/content/categories.json`:

```json
{
  "category_id": 5,
  "category_name": "New Category"
}
```

Reference this category in articles using `"category_id": 5`.

Each category with posts gets a page at `/topics/<name-as-slug>/`.

## Deployment

The site is a static export (`out/`) served by GitHub Pages on the custom domain `miswag.engineering` (set in the repository's Pages settings).

`.github/workflows/deploy.yml` runs on every push to `main`: Node 20, `npm ci`, `next build`, add `.nojekyll`, then upload `out/` and deploy it to Pages.

`wrangler.jsonc` and `npm run deploy` are kept so the same tree can also be served from Cloudflare Workers static assets (as the staging copy is); GitHub Pages does not use them.

## License

MIT
