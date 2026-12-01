/** Small DOM helpers shared by the page's client components. */

/** The element with this id. Heading anchors can start with a digit, so the id is escaped. */
function byId(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#${CSS.escape(id)}`)
}

/** Cleanup for an effect that set nothing up. */
function noop(): void {
  // Nothing to tear down.
}

function prefersReducedMotion(): boolean {
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** How far down the viewport the reading line sits: a heading or card above it counts as reached. */
const READING_LINE = 0.3
/** How far above the line a scroll target is put, so it counts as reached and what follows it does not. */
const LINE_CLEARANCE = 24
/** Beyond this many screens a smooth scroll is a long blur, so the page jumps. */
const SMOOTH_SCREENS = 2
/** Late images and embeds move the target after the scroll; these re-aim at it. */
const SETTLE_AFTER_MS = [700, 1600]
const OFF_TARGET_PX = 40

function offsetFromLine(el: HTMLElement): number {
  return el.getBoundingClientRect().top - (globalThis.innerHeight * READING_LINE - LINE_CLEARANCE)
}

/**
 * Scrolls the article so the element sits just above the reading line. That is
 * the one position where the scroll-spy is certain to pick it, however short
 * its section is, so a click on the rail, the chart or the bingo card always
 * ends with everything highlighting the thing that was clicked.
 */
function scrollToReadingLine(id: string): void {
  const el = byId(id)
  if (!el) {
    return
  }
  el.closest("details")?.setAttribute("open", "")
  const distance = offsetFromLine(el)
  const near = Math.abs(distance) < globalThis.innerHeight * SMOOTH_SCREENS
  globalThis.scrollBy({ top: distance, behavior: near && !prefersReducedMotion() ? "smooth" : "instant" })
  for (const delay of SETTLE_AFTER_MS) {
    globalThis.setTimeout(() => {
      const drift = offsetFromLine(el)
      if (Math.abs(drift) > OFF_TARGET_PX) {
        globalThis.scrollBy({ top: drift, behavior: "instant" })
      }
    }, delay)
  }
  globalThis.history.replaceState(null, "", `#${id}`)
}

export { byId, noop, prefersReducedMotion, READING_LINE, scrollToReadingLine }
