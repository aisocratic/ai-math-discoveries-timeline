import type { ReactNode } from "react"

import { splitMathContent } from "./content"
import { DiscoveryCard } from "./discovery-card"
import { MathFigure } from "./math-figure"
import { TimelineHeading } from "./timeline-heading"

/**
 * The body in reading order: markdown runs, with the dated headings, the
 * discovery cards and the figures between them. The caller says how a markdown
 * run is rendered, because the published body renders it on the server and a
 * draft renders it in the browser.
 */
function MathParts({ content, renderMarkdown }: { content: string; renderMarkdown: (id: string, markdown: string) => ReactNode }) {
  return (
    <>
      {splitMathContent(content).map((part) => {
        if (part.type === "heading") {
          return <TimelineHeading key={part.id} id={part.id} title={part.title} date={part.date} />
        }
        if (part.type === "card") {
          return <DiscoveryCard key={part.id} id={part.id} />
        }
        return part.type === "markdown" ? renderMarkdown(part.id, part.content) : <MathFigure key={part.id} figure={part.figure} />
      })}
    </>
  )
}

export { MathParts }
