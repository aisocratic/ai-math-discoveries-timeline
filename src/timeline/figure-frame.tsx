import type { ReactNode } from "react"

/** The shared chrome of the article's figures: a labelled card with a caption. */
function FigureFrame({ title, caption, children }: { title: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-border bg-card/70 backdrop-blur">
      <p className="border-b border-border/60 px-4 py-2.5 font-code text-micro uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
      <div className="px-4 py-5">{children}</div>
      <figcaption className="border-t border-border/60 px-4 py-2.5 text-micro text-muted-foreground">{caption}</figcaption>
    </figure>
  )
}

export { FigureFrame }
