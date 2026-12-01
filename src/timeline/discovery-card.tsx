"use client"

import type { CSSProperties } from "react"
import { ExplainerPlayer as Player } from "./explainer/player"
import { ArrowUpRight } from "lucide-react"

import { findDiscovery, HEADINGS } from "./discoveries"
import type { Discovery, FullCard } from "./discoveries"
import { PROBLEM_FORMULAS, PROBLEM_QUESTIONS } from "./events"
import { STATUS } from "./status"

/** The card's accent: the colour of how far the result has been checked. */
function toneStyle(hex: string): CSSProperties {
  return { "--tone": hex } as CSSProperties
}

const ACTIVE_FRAME =
  "transition-[border-color,box-shadow] duration-500 data-[active=true]:border-[var(--tone)] data-[active=true]:shadow-[0_0_0_1px_var(--tone),0_18px_50px_-24px_var(--tone)]"

function StatusLine({ discovery, lead }: { discovery: Discovery; lead?: string }) {
  const status = STATUS[discovery.card.status ?? discovery.event.status]
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-code text-micro uppercase tracking-[0.16em] text-muted-foreground">
      <span aria-hidden className="size-2 rounded-full bg-[var(--tone)]" />
      {lead ? <span className="text-foreground">{lead}</span> : null}
      <span title={status.gloss}>{status.label}</span>
      <span aria-hidden>·</span>
      <span>{discovery.event.date}</span>
      {discovery.result.scope ? <span className="rounded-full border border-border px-1.5 py-px normal-case tracking-normal">{discovery.result.scope}</span> : null}
    </p>
  )
}

function Answer({ index, heading, children }: { index: number; heading: string; children: string }) {
  return (
    <div className="bg-card px-5 py-4">
      <dt className="flex items-baseline gap-2 font-code text-micro uppercase tracking-[0.16em] text-muted-foreground">
        <span className="tabular-nums text-[var(--tone)]">0{index + 1}</span>
        {heading}
      </dt>
      <dd className="mt-1.5 text-body leading-relaxed text-foreground">{children}</dd>
    </div>
  )
}

function CardFooter({ discovery, card }: { discovery: Discovery; card: FullCard }) {
  const { result } = discovery
  return (
    <footer className="space-y-2 border-t border-border/60 px-5 py-3 text-sm text-muted-foreground">
      <p>
        <span className="font-code text-micro uppercase tracking-[0.16em]">Status </span>
        <span className="text-foreground">{result.result}.</span>
        {result.source ? (
          <a href={result.source} className="ml-2 inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-foreground">
            Proof record <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        ) : null}
      </p>
      {card.reaction ? (
        <p className="border-l-2 border-[var(--tone)] pl-3">
          <span className="font-medium text-foreground">{card.reaction.who}: </span>
          {card.reaction.href ? <a href={card.reaction.href} className="underline decoration-border underline-offset-2 hover:text-foreground">{card.reaction.text}</a> : card.reaction.text}
        </p>
      ) : null}
    </footer>
  )
}

/** The standard card: what the problem is, a film that shows it, and the same four answers every time. */
function FullDiscoveryCard({ discovery, card }: { discovery: Discovery; card: FullCard }) {
  const { result } = discovery
  const headings = HEADINGS[card.era]
  const answers = [card.hard, card.means, card.how, card.changes]
  const tone = STATUS[card.status ?? discovery.event.status].hex

  return (
    <section
      id={discovery.id}
      aria-label={card.title}
      style={toneStyle(tone)}
      className={`not-prose my-8 scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-card/80 backdrop-blur ${ACTIVE_FRAME}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pb-4 pt-5">
        <div className="min-w-0 flex-1 basis-64">
          <StatusLine discovery={discovery} />
          <h3 className="mt-2 font-sentient text-2xl font-semibold leading-tight text-foreground">{card.title}</h3>
          <p className="mt-1.5 text-body text-muted-foreground">{PROBLEM_QUESTIONS[result.name]}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-serif text-xl text-foreground">{PROBLEM_FORMULAS[result.name]}</p>
          {result.duration ? <p className="mt-1 font-code text-micro uppercase tracking-wider text-muted-foreground">{result.duration}</p> : null}
        </div>
      </header>
      <div className="px-3 sm:px-5">
        <Player name={card.film} />
      </div>
      <dl className="mt-5 grid gap-px border-t border-border/60 bg-border/60 sm:grid-cols-2">
        {answers.map((answer, index) => (
          <Answer key={headings[index]} index={index} heading={headings[index]}>{answer}</Answer>
        ))}
      </dl>
      <CardFooter discovery={discovery} card={card} />
    </section>
  )
}

/** A later stop for a problem that already has its card: one line on what moved. */
function UpdateDiscoveryCard({ discovery, note }: { discovery: Discovery; note: string }) {
  const tone = STATUS[discovery.card.status ?? discovery.event.status].hex
  return (
    <aside
      id={discovery.id}
      aria-label={`Update: ${discovery.card.title}`}
      style={toneStyle(tone)}
      className={`not-prose my-6 scroll-mt-28 rounded-xl border border-border bg-card/70 px-4 py-3 backdrop-blur ${ACTIVE_FRAME}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <StatusLine discovery={discovery} lead="Update" />
        <span className="font-serif text-sm text-muted-foreground">{PROBLEM_FORMULAS[discovery.result.name]}</span>
      </div>
      <p className="mt-1.5 text-body text-foreground">
        <span className="font-semibold">{discovery.card.title}. </span>
        {note}
      </p>
    </aside>
  )
}

function DiscoveryCard({ id }: { id: string }) {
  const discovery = findDiscovery(id)
  if (!discovery) {
    return null
  }
  return discovery.card.kind === "full"
    ? <FullDiscoveryCard discovery={discovery} card={discovery.card} />
    : <UpdateDiscoveryCard discovery={discovery} note={discovery.card.note} />
}

export { DiscoveryCard }
