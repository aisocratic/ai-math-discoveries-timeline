/**
 * Cutting the post body where the page inserts a figure.
 *
 * The body is plain markdown written in the blog editor and stays that way:
 * nothing here edits it. A figure is attached to a `#` section by the slug the
 * markdown renderer gives that heading, and is placed after the section's
 * opening paragraph (so the prose introduces it) or at the section's end. A
 * discovery card (discoveries.ts) is placed in front of the paragraph that
 * opens with its result's passage.
 */

import { slugify } from "../slugify"

import { DISCOVERIES } from "./discoveries"
import { MATH_EVENTS } from "./events"

type FigureName = "frontier-math" | "proof-scale"

interface FigureSlot {
  figure: FigureName
  /** After the section's opening paragraph, or after its last one. */
  at: "lead" | "end"
}

interface MarkdownPart {
  type: "markdown"
  /** Stable across renders: the part's offset in the body. */
  id: string
  content: string
}

interface FigurePart {
  type: "figure"
  id: string
  figure: FigureName
}

interface HeadingPart {
  type: "heading"
  id: string
  title: string
  date: string
}

interface CardPart {
  type: "card"
  /** The card's DOM id, which is also its key in discoveries.ts. */
  id: string
}

type MathPart = MarkdownPart | FigurePart | HeadingPart | CardPart

interface Cut {
  at: number
  figure: FigureName
}

/** Section heading slug → the figure that illustrates it. */
const SECTION_FIGURES = new Map<string, FigureSlot>([
  ["2023-to-2024-language-models-start-searching", { figure: "frontier-math", at: "end" }],
  ["what-a-machine-checked-proof-is-worth", { figure: "proof-scale", at: "lead" }],
])

const HEADING = /^#\s+.+$/gmu
const HEADING_MARK = /^#\s+/u

/** Offset just past the first paragraph that follows `from`. */
function afterFirstParagraph(content: string, from: number, end: number): number {
  const start = content.slice(from, end).search(/\S/u)
  if (start === -1) {
    return end
  }
  const breakAt = content.indexOf("\n\n", from + start)
  return breakAt === -1 || breakAt > end ? end : breakAt
}

/** Where each figure goes, in reading order. */
function findCuts(content: string): Cut[] {
  const headings = [...content.matchAll(HEADING)]
  return headings.flatMap((heading, index) => {
    const slot = SECTION_FIGURES.get(slugify(heading[0].replace(HEADING_MARK, "").trim()))
    if (!slot) {
      return []
    }
    const end = headings[index + 1]?.index ?? content.length
    const lead = afterFirstParagraph(content, heading.index + heading[0].length, end)
    return [{ at: slot.at === "end" ? end : lead, figure: slot.figure }]
  })
}

const PARAGRAPH_BREAK = "\n\n"
/** Stands in for a card while the text around it is still one string. */
const CARD_MARK = /\n\n%%card:(\d+)%%\n\n/u

/** Puts a marker for each discovery card in front of the paragraph its passage opens. */
function markCards(content: string): string {
  let marked = content
  for (const [index, discovery] of DISCOVERIES.entries()) {
    const at = marked.indexOf(discovery.result.passage)
    if (at !== -1) {
      const paragraph = marked.lastIndexOf(PARAGRAPH_BREAK, at)
      const start = paragraph === -1 ? 0 : paragraph + PARAGRAPH_BREAK.length
      marked = `${marked.slice(0, start)}${PARAGRAPH_BREAK}%%card:${index}%%${PARAGRAPH_BREAK}${marked.slice(start)}`
    }
  }
  return marked
}

const SUBHEADINGS = [
  ["**HAWK** is", "HAWK Signature Security"],
  ["**AES**, reduced", "Reduced-Round AES"],
  ["**August 10.**", "Zeros of the Riemann Zeta Function"],
  ["**August 23.**", "Complex Structures on the Six-Sphere"],
  ["On October 6 OpenAI", "Quasi-Riemann Hypothesis"],
  ["**Harmonic analysis.**", "Local Smoothing Conjecture"],
  ["**Complexity theory.**", "Exponential Time Hypothesis"],
  ["**Quantum field theory.**", "Yang–Mills Existence and Mass Gap"],
  ["**VP ≠ VNP, twice.**", "VP versus VNP"],
  ["**The matrix multiplication exponent.**", "Matrix Multiplication Exponent"],
  ["**Linear programming.**", "Strongly Polynomial Linear Programming"],
  ["The same day Venkatesa", "Quantizing Gravity in Four Dimensions"],
  ["Google arrived the same day", "Integer Factoring and Discrete Logarithms"],
] as const

function bodyPart(content: string, offset: number): (MarkdownPart | CardPart)[] {
  let body = content.trim()
  if (!body) {
    return []
  }
  for (const [prefix, title] of SUBHEADINGS) {
    body = body.replace(`- ${prefix}`, prefix).replace(prefix, () => `

## ${title}

${prefix}`)
  }
  // split() with one capture group alternates text and card index.
  return markCards(body).split(CARD_MARK).flatMap((piece, index): (MarkdownPart | CardPart)[] => {
    if (index % 2 === 1) {
      return [{ type: "card", id: DISCOVERIES[Number(piece)].id }]
    }
    return piece.trim() ? [{ type: "markdown", id: `text-${offset}-${index}`, content: piece }] : []
  })
}

function markdownPart(content: string, offset: number): Exclude<MathPart, FigurePart>[] {
  const parts: Exclude<MathPart, FigurePart>[] = []
  let cursor = 0
  for (const heading of content.matchAll(HEADING)) {
    const text = heading[0].replace(HEADING_MARK, "")
    const event = MATH_EVENTS.find((stop) => stop.id === slugify(text))
    const separator = text.indexOf(": ")
    if (event && separator !== -1) {
      parts.push(...bodyPart(content.slice(cursor, heading.index), offset + cursor), {
        type: "heading", id: event.id, title: event.title, date: text.slice(0, separator),
      })
      cursor = heading.index + heading[0].length
    }
  }
  return [...parts, ...bodyPart(content.slice(cursor), offset + cursor)]
}

/** The body as markdown runs with the figures between them. */
function splitMathContent(content: string): MathPart[] {
  const parts: MathPart[] = []
  let cursor = 0
  for (const cut of findCuts(content)) {
    parts.push(...markdownPart(content.slice(cursor, cut.at), cursor), { type: "figure", id: cut.figure, figure: cut.figure })
    cursor = cut.at
  }
  parts.push(...markdownPart(content.slice(cursor), cursor))
  return parts
}

export { SECTION_FIGURES, splitMathContent }
export type { FigureName, MathPart }
