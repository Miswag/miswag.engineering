/**
 * Small looping drawings for the topic cards, drawn in the text colour with one red mark.
 * Known topics get their own picture; any other topic gets the partition grid.
 */
export function TopicArt({ slug }: { slug: string }) {
  if (slug === "frontend-engineering") {
    return (
      <svg className="art" viewBox="0 0 320 160" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        <rect x="128" y="40" width="64" height="80" rx="12" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="2" />
        <text x="160" y="140" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="11" fill="currentColor" fillOpacity=".55">
          buffer
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} className="art-event" cx="8" cy={60 + (i % 3) * 20} r="7" fill={i === 2 ? "var(--accent)" : "currentColor"} style={{ animationDelay: `${(i * 0.72).toFixed(2)}s` }} />
        ))}
      </svg>
    )
  }
  if (slug === "software-development") {
    return (
      <svg className="art" viewBox="0 0 300 160" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} className="art-lane" x1="0" x2="300" y1={30 + i * 30} y2={30 + i * 30} stroke="currentColor" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" style={{ animationDuration: `${1.2 + i * 0.35}s` }} />
        ))}
        <g className="art-cursor">
          <rect x="60" y="14" width="3" height="110" rx="1.5" fill="var(--accent)" />
          <text x="68" y="140" fontFamily="var(--font-mono)" fontSize="11" fill="currentColor" fillOpacity=".55">
            consumer group
          </text>
        </g>
      </svg>
    )
  }
  if (slug === "ai-engineering") {
    // A small network: three layers of nodes, signals running along the links, one red output.
    const layers = [
      [40, 80, 120],
      [30, 63, 97, 130],
      [60, 100],
    ]
    const xs = [40, 150, 260]
    const links: { x1: number; y1: number; x2: number; y2: number; k: number }[] = []
    layers.slice(0, -1).forEach((ys, l) =>
      ys.forEach((y1, a) => layers[l + 1].forEach((y2, b) => links.push({ x1: xs[l], y1, x2: xs[l + 1], y2, k: l * 7 + a * 3 + b }))),
    )
    return (
      <svg className="art" viewBox="0 0 300 160" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        {links.map((p, i) => (
          <line key={i} {...p} stroke="currentColor" strokeOpacity=".22" strokeWidth="1.5" />
        ))}
        {links.map((p, i) => (
          <line key={`s${i}`} className="art-lane" {...p} stroke="currentColor" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 25" style={{ animationDuration: `${1.4 + (p.k % 5) * 0.3}s`, animationDelay: `${((p.k * 0.17) % 1.5).toFixed(2)}s` }} />
        ))}
        {layers.map((ys, l) =>
          ys.map((y, i) => (
            <circle key={`${l}-${i}`} className="art-pulse" cx={xs[l]} cy={y} r={l === 2 ? 9 : 7} fill={l === 2 && i === 0 ? "var(--accent)" : "currentColor"} style={{ animationDelay: `${(l * 0.4 + i * 0.15).toFixed(2)}s` }} />
          )),
        )}
      </svg>
    )
  }
  const cells = []
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 10; c++)
      cells.push(
        <rect
          key={`${r}-${c}`}
          className="art-pulse"
          x={c * 30}
          y={r * 36 + 10}
          width="24"
          height="28"
          rx="5"
          fill={r === 1 && c === 6 ? "var(--accent)" : "currentColor"}
          style={{ animationDelay: `${((c + r * 2) * 0.12).toFixed(2)}s` }}
        />,
      )
  return (
    <svg className="art" viewBox="0 0 300 160" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {cells}
    </svg>
  )
}

const BLURBS: Record<string, string> = {
  "data-engineering": "Warehouses, pipelines, catalogs and data quality",
  "software-development": "Backend services, queues and the code that ships orders",
  "frontend-engineering": "The web, browser SDKs and analytics in the client",
  "cloud-architecture": "Infrastructure, networking and running it all in the cloud",
  "machine-learning": "Models, features and putting them in production",
  "product-design": "How the product is shaped, and why",
  "ai-engineering": "LLMs, agents and shipping AI features to real users",
}

export const topicBlurb = (slug: string, name: string) => BLURBS[slug] ?? `Articles about ${name.toLowerCase()}`
