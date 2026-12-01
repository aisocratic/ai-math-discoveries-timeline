"use client"

import { useEffect, useState } from "react"

import { byId, READING_LINE } from "./dom"

const THROTTLE_MS = 60
const SETTLE_MS = 500
const SETTLE_FOR_MS = 12_000

type Timer = ReturnType<typeof globalThis.setTimeout>

/** Index of the last id whose element is above the reading line, or -1 before the first. */
function lastReached(ids: readonly string[]): number {
  const line = globalThis.innerHeight * READING_LINE
  let reached = -1
  for (const [index, id] of ids.entries()) {
    const el = byId(id)
    if (el && el.getBoundingClientRect().top <= line) {
      reached = index
    }
  }
  return reached
}

/**
 * Re-measures for a while after mount. The article grows under the reader:
 * a draft's body arrives client-side and lazy images move every anchor below
 * them, and growth is not a scroll.
 */
function settleFor(measure: () => void): () => void {
  const settle = globalThis.setInterval(measure, SETTLE_MS)
  const stop = globalThis.setTimeout(() => {
    globalThis.clearInterval(settle)
  }, SETTLE_FOR_MS)
  return () => {
    globalThis.clearInterval(settle)
    globalThis.clearTimeout(stop)
  }
}

/**
 * Calls `measure` on scroll, resize and page growth. Throttled with a timer,
 * not requestAnimationFrame: a rAF callback is never delivered in a hidden tab,
 * which would leave the "already scheduled" latch raised for good.
 */
function watchScroll(measure: () => void): () => void {
  let queued: Timer | null = null
  const run = () => {
    queued = null
    measure()
  }
  const onScroll = () => {
    queued ??= globalThis.setTimeout(run, THROTTLE_MS)
  }
  const grown = new ResizeObserver(onScroll)
  const stopSettling = settleFor(measure)
  globalThis.addEventListener("scroll", onScroll, { passive: true })
  globalThis.addEventListener("resize", onScroll)
  grown.observe(document.documentElement)
  onScroll()
  return () => {
    globalThis.removeEventListener("scroll", onScroll)
    globalThis.removeEventListener("resize", onScroll)
    grown.disconnect()
    stopSettling()
    globalThis.clearTimeout(queued ?? 0)
  }
}

interface ReadingPosition {
  /** Index of the last section heading the reader has scrolled past, or -1 before the first. */
  section: number
  /** Id of the discovery card being read, when the reader is at or past one in that section. */
  card: string | null
}

const START: ReadingPosition = { section: -1, card: null }

function topOf(id: string | undefined): number | null {
  const el = id === undefined ? null : byId(id)
  return el ? el.getBoundingClientRect().top : null
}

/** The last card reached counts only while it sits under the heading being read. */
function measure(sections: readonly string[], cards: readonly string[]): ReadingPosition {
  const section = lastReached(sections)
  const card = cards[lastReached(cards)]
  const cardTop = topOf(card)
  const headingTop = topOf(sections[section])
  const under = cardTop !== null && (headingTop === null || cardTop >= headingTop)
  return { section, card: under ? card : null }
}

/**
 * Where the reader is: the dated section, and the discovery card inside it.
 * Everything that follows the reader (the rail, the date, the chart, the bingo
 * card, the highlighted chapter) takes this one value, so they cannot disagree.
 */
function useReadingPosition(sections: readonly string[], cards: readonly string[]): ReadingPosition {
  const [position, setPosition] = useState(START)

  useEffect(
    () =>
      watchScroll(() => {
        const next = measure(sections, cards)
        setPosition((current) => (current.section === next.section && current.card === next.card ? current : next))
      }),
    [sections, cards],
  )

  return position
}

/** Marks the element with this id as the one being read, for as long as it is. */
function useMarkActive(id: string | null | undefined): void {
  useEffect(() => {
    const el = id ? byId(id) : null
    el?.setAttribute("data-active", "true")
    return () => {
      el?.removeAttribute("data-active")
    }
  }, [id])
}

export { useMarkActive, useReadingPosition }
export type { ReadingPosition }
