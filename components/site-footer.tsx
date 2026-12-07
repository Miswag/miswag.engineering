import { getFooterContent } from "@/lib/data"
import { withBasePath } from "@/lib/utils"
import { CodeRain } from "@/components/code-rain/code-rain"
import { getRainText } from "@/lib/rain-text"

export async function SiteFooter() {
  const [footer, rainText] = await Promise.all([getFooterContent(), getRainText()])
  const year = new Date().getUTCFullYear()
  return (
    <footer className="mt-[clamp(40px,5vw,64px)]">
      <div className="relative h-[150px] overflow-hidden border-t border-line md:h-[200px]">
        {/* The rain's floor starts about a quarter of the way down; lift it so the line sits right under the border. */}
        <div className="absolute inset-x-0 -top-[30%] bottom-0">
          <CodeRain text={rainText} />
        </div>
        <div className="wrap absolute inset-x-0 top-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[13px] text-muted">
          <span>© {year} Miswag. All rights reserved.</span>
          <nav aria-label="Follow Miswag" className="flex flex-wrap gap-x-5 gap-y-2">
            {footer.socialLinks.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-fg">
                {s.name}
              </a>
            ))}
            <a href={withBasePath("/feed.xml")} className="transition-colors hover:text-fg">
              RSS
            </a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
