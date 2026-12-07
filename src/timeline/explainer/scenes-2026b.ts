/** Films for October and November 2026. */

import { ZETA_ZEROS } from "../figure-data"
import { arrow, axes, box, C, check, dot, ease, lerp, path, rand, seg, span, text } from "./kit"
import type { Ctx, Explainer, Frame, Point } from "./kit"

const TAU = Math.PI * 2

/* ── Unique Games ─────────────────────────────────────────────────────── */

const NET_NODES = 9
const NET_EDGES: readonly Point[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [0, 8], [2, 8], [4, 8], [6, 8], [1, 5], [3, 7]]

function netNode(cx: number, index: number): Point {
  if (index === NET_NODES - 1) {
    return [cx, 170]
  }
  const angle = (index / (NET_NODES - 1)) * TAU
  return [cx + 100 * Math.cos(angle), 170 + 100 * Math.sin(angle)]
}

/** One constraint network; `good` is the share of links an assignment satisfies. */
function drawNet(frame: Frame, cx: number, appear: number, judged: number, good: number, salt: number): void {
  for (const [index, [a, b]] of NET_EDGES.entries()) {
    const [ax, ay] = netNode(cx, a)
    const [bx, by] = netNode(cx, b)
    const ok = rand(index + salt) < good
    const at = ease(span(judged, index * 0.05, index * 0.05 + 0.2))
    seg(frame.ctx, ax, ay, bx, by, { color: C.mute, width: 1.5, p: ease(span(appear, 0.2, 0.8)) })
    seg(frame.ctx, ax, ay, bx, by, { color: ok ? C.green : C.rose, width: 2.5, alpha: at })
  }
  for (let index = 0; index < NET_NODES; index += 1) {
    const [x, y] = netNode(cx, index)
    dot(frame.ctx, x, y, 6, { color: C.ink, alpha: ease(span(appear, index * 0.05, index * 0.05 + 0.3)) })
  }
}

const uniqueGames: Explainer = {
  label: "Two networks of constraints that look alike, one almost fully satisfiable and one hardly at all, and no fast way to tell them apart",
  scenes: [
    { caption: "A network of constraints. Each link says how the values at its two ends must differ.", seconds: 4.5 },
    { caption: "In one world, almost every link can be satisfied at once.", seconds: 4 },
    { caption: "In another, even the best assignment satisfies very few.", seconds: 4 },
    { caption: "The theorem: handed a network, no efficient algorithm can tell which world it came from.", seconds: 5.5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const hide = ease(frame.on(3))
    drawNet(frame, 170, on(0), on(1) * (1 - hide), 0.93, 3)
    drawNet(frame, 470, on(0), on(2) * (1 - hide), 0.15, 60)
    text(ctx, "xᵢ − xⱼ ≡ c", 320, 40, { font: "serif", size: 18, alpha: ease(span(on(0), 0.5, 0.9)) })
    text(ctx, "almost all satisfied", 170, 312, { color: C.green, size: 12, alpha: ease(on(1)) * (1 - hide) })
    text(ctx, "almost none", 470, 312, { color: C.rose, size: 12, alpha: ease(on(2)) * (1 - hide) })
    text(ctx, "?", 170, 312, { size: 26, font: "serif", color: C.amber, alpha: hide })
    text(ctx, "?", 470, 312, { size: 26, font: "serif", color: C.amber, alpha: hide })
    text(ctx, "≟", 320, 170, { size: 40, font: "serif", color: C.amber, alpha: hide })
    text(ctx, "telling them apart is as hard as solving them", 320, 344, { size: 11, color: C.dim, alpha: span(on(3), 0.5, 1) })
  },
}

/* ── Exponential Time Hypothesis ──────────────────────────────────────── */

const SWITCHES = 10

function growthCurve(rate: (x: number) => number): Point[] {
  return Array.from({ length: 50 }, (_, index) => {
    const x = index / 49
    return [330 + x * 270, 300 - Math.min(210, rate(x) * 210)]
  })
}

const BRUTE = growthCurve((x) => (2 ** (x * 9) - 1) / 511)
const SUBEXP = growthCurve((x) => (0.45 * (2 ** (x * 7) - 1)) / 127)
const POLY = growthCurve((x) => x * x * 0.16)

const eth: Explainer = {
  label: "A row of switches, a brute-force curve doubling with each switch, and a new algorithm in the zone the hypothesis ruled out",
  scenes: [
    { caption: "3-SAT: set n switches so that every rule in a list is satisfied.", seconds: 4.5 },
    { caption: "Brute force tries every setting. Each extra switch doubles the work: 2ⁿ.", seconds: 4.5 },
    { caption: "The hypothesis: nothing does fundamentally better. The zone below is off limits.", seconds: 5 },
    { caption: "October 2026: an algorithm inside the zone. Faster than any 2ᶜⁿ, still far from polynomial.", seconds: 5.5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const appear = on(0)
    const tried = on(1)
    for (let index = 0; index < SWITCHES; index += 1) {
      const at = ease(span(appear, index * 0.05, index * 0.05 + 0.2))
      const counter = Math.floor(t * (tried > 0 ? 24 : 2.5))
      const flipped = Math.floor(counter / 2 ** index) % 2 === 1
      const x = 48 + (index % 5) * 48
      const y = 110 + Math.floor(index / 5) * 60
      box(ctx, x, y, 34, 18, { color: flipped ? C.teal : C.mute, radius: 9, alpha: at })
      dot(ctx, x + (flipped ? 25 : 9), y + 9, 7, { color: C.ink, alpha: at })
    }
    for (let clause = 0; clause < 3; clause += 1) {
      const at = ease(span(appear, 0.5 + clause * 0.1, 0.8 + clause * 0.1))
      text(ctx, ["(x₁ ∨ ¬x₄ ∨ x₇)", "(¬x₂ ∨ x₃ ∨ x₉)", "(x₅ ∨ x₆ ∨ ¬x₁₀)"][clause], 150, 250 + clause * 24, { font: "serif", size: 14, alpha: at, color: C.dim })
    }
    text(ctx, `${SWITCHES} switches: ${2 ** SWITCHES} settings`, 150, 84, { size: 11, color: C.dim, alpha: ease(tried) })
    axes(ctx, 330, 300, 280, 220, ease(tried * 3))
    text(ctx, "switches n →", 566, 316, { size: 10, color: C.dim, alpha: ease(tried * 3) })
    text(ctx, "steps", 330, 68, { size: 10, color: C.dim, alpha: ease(tried * 3), align: "left" })
    const wall = ease(on(2))
    path(ctx, [...BRUTE, [600, 300], [330, 300]], { fill: C.rose, alpha: 0.1 * wall, close: true })
    text(ctx, "ruled out by ETH", 548, 268, { color: C.rose, size: 11, alpha: wall })
    path(ctx, BRUTE, { color: C.ink, width: 2.2, p: ease(tried) })
    text(ctx, "2ⁿ", 560, 96, { font: "serif", size: 17, alpha: span(tried, 0.7, 1) })
    path(ctx, POLY, { color: C.mute, width: 1.5, dash: [3, 5], p: wall })
    text(ctx, "polynomial", 420, 312, { size: 10, color: C.dim, alpha: wall })
    const found = on(3)
    path(ctx, SUBEXP, { color: C.orange, width: 2.8, p: ease(found), glow: 10 })
    text(ctx, "new: below every 2ᶜⁿ", 452, 190, { color: C.orange, size: 12, alpha: span(found, 0.6, 1) })
  },
}

/* ── Matrix multiplication ────────────────────────────────────────────── */

const SIZE = 4
const TILE = 22

function drawMatrix(ctx: Ctx, x: number, y: number, alpha: number, lit: (row: number, column: number) => string | null): void {
  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      box(ctx, x + column * TILE, y + row * TILE, TILE - 3, TILE - 3, { color: lit(row, column) ?? C.faint, alpha, radius: 3 })
    }
  }
}

const EXPONENTS = [
  { value: 3, label: "school method", year: "" },
  { value: 2.807, label: "Strassen", year: "1969" },
  { value: 2.371, label: "best before 2026", year: "" },
  { value: 2.25, label: "9/4", year: "2026" },
] as const

function exponentX(value: number): number {
  return 80 + (value - 2) * 480
}

const matrixMult: Explainer = {
  label: "Two matrices multiplied entry by entry, Strassen's saving of one multiplication, and the exponent falling to nine quarters",
  scenes: [
    { caption: "Multiplying two n×n matrices the school way: every row meets every column. n³ multiplications.", seconds: 5 },
    { caption: "Strassen, 1969: for 2×2 blocks, seven multiplications do the work of eight.", seconds: 4.5 },
    { caption: "Repeat the trick and the exponent drops below 3. For decades it kept inching down.", seconds: 5 },
    { caption: "2026: an exponent of at most 9/4, with write-ups by people. 2 is the floor.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const sweep = on(0)
    const top = 1 - ease(on(2))
    const step = Math.min(SIZE * SIZE - 1, Math.floor(sweep * SIZE * SIZE))
    const row = Math.floor(step / SIZE)
    const column = step % SIZE
    const alpha = ease(sweep * 4) * top
    drawMatrix(ctx, 70, 70, alpha, (r) => (r === row && sweep < 1 ? C.teal : null))
    text(ctx, "×", 180, 112, { size: 20, alpha })
    drawMatrix(ctx, 200, 70, alpha, (_, c) => (c === column && sweep < 1 ? C.violet : null))
    text(ctx, "=", 310, 112, { size: 20, alpha })
    drawMatrix(ctx, 330, 70, alpha, (r, c) => (r * SIZE + c < step || sweep >= 1 ? C.amber : r === row && c === column ? C.ink : null))
    text(ctx, `${Math.min(64, Math.floor(sweep * 64))} multiplications`, 520, 100, { size: 13, alpha })
    text(ctx, "n³ = 64", 520, 124, { size: 13, font: "serif", color: C.dim, alpha: span(sweep, 0.9, 1) * top })
    const trick = on(1)
    for (let index = 0; index < 8; index += 1) {
      const gone = index === 7 ? 1 - ease(span(trick, 0.5, 0.8)) : 1
      box(ctx, 152 + index * 42, 196, 34, 34, { color: index === 7 ? C.rose : C.teal, alpha: ease(span(trick, index * 0.04, index * 0.04 + 0.2)) * gone * top, radius: 6 })
    }
    text(ctx, trick > 0.8 ? "7 multiplications" : "8 multiplications", 320, 252, { size: 13, alpha: ease(trick * 3) * top, color: trick > 0.8 ? C.teal : C.ink })
    const line = ease(on(2))
    seg(ctx, 80, 190, 560, 190, { color: C.mute, width: 2, p: line })
    text(ctx, "exponent ω", 320, 96, { size: 12, color: C.dim, alpha: line })
    for (const tick of [2, 2.25, 2.5, 2.75, 3]) {
      seg(ctx, exponentX(tick), 184, exponentX(tick), 196, { color: C.mute, alpha: line })
      text(ctx, String(tick), exponentX(tick), 212, { size: 10, color: C.dim, alpha: line })
    }
    for (const [index, mark] of EXPONENTS.entries()) {
      const last = index === EXPONENTS.length - 1
      const at = last ? ease(on(3)) : ease(span(on(2), 0.2 + index * 0.22, 0.45 + index * 0.22))
      const x = exponentX(mark.value)
      dot(ctx, x, 190, last ? 9 : 6, { color: last ? C.orange : C.teal, alpha: at, glow: last ? 16 : 0 })
      text(ctx, mark.label, x, last ? 128 : 162 - (index % 2) * 18, { size: last ? 20 : 11, font: last ? "serif" : "mono", color: last ? C.orange : C.dim, alpha: at })
      text(ctx, mark.year, x, 232, { size: 10, color: last ? C.orange : C.dim, alpha: at })
    }
    arrow(ctx, 540, 286, 96, 286, { color: C.dim, width: 1.5, p: line })
    text(ctx, "faster", 320, 304, { size: 10, color: C.dim, alpha: line })
  },
}

/* ── Riemann hypothesis ───────────────────────────────────────────────── */

const MORE_ZEROS = [49.774, 52.97, 56.446, 59.347, 60.832, 65.113, 67.08, 69.546, 72.067, 75.705, 77.145, 79.337, 82.91, 84.735, 87.425, 88.809, 92.492, 94.651, 95.871, 98.831]
const ZEROS = [...ZETA_ZEROS, ...MORE_ZEROS]
const NUMBERS = 60
const LINE_X = 460

function isPrime(value: number): boolean {
  if (value < 2) {
    return false
  }
  for (let divisor = 2; divisor * divisor <= value; divisor += 1) {
    if (value % divisor === 0) {
      return false
    }
  }
  return true
}

const STAIRS: Point[] = []
let primesSoFar = 0
for (let value = 2; value <= NUMBERS; value += 1) {
  const x = 40 + (value / NUMBERS) * 240
  STAIRS.push([x, 286 - primesSoFar * 9])
  if (isPrime(value)) {
    primesSoFar += 1
    STAIRS.push([x, 286 - primesSoFar * 9])
  }
}
const SMOOTH: Point[] = Array.from({ length: 40 }, (_, index) => {
  const value = 2 + (index / 39) * (NUMBERS - 2)
  return [40 + (value / NUMBERS) * 240, 286 - (value / Math.log(value)) * 9 * 1.13]
})

function drawPrimes(frame: Frame): void {
  const { ctx, on } = frame
  const run = on(0)
  for (let value = 2; value <= NUMBERS; value += 1) {
    const at = ease(span(run, value / 150, value / 150 + 0.1))
    dot(ctx, 40 + (value / NUMBERS) * 240, 316, isPrime(value) ? 3 : 1.5, { color: isPrime(value) ? C.teal : C.mute, alpha: at })
  }
  text(ctx, "primes up to 60", 160, 338, { size: 10, color: C.dim, alpha: ease(run) })
  path(ctx, STAIRS, { color: C.teal, width: 2, p: ease(span(run, 0.35, 0.85)) })
  path(ctx, SMOOTH, { color: C.dim, width: 1.2, dash: [4, 4], p: ease(span(run, 0.6, 1)) })
  text(ctx, "how many primes so far", 44, 110, { size: 10, color: C.dim, alpha: span(run, 0.5, 0.8), align: "left" })
  text(ctx, "smooth guess", 236, 216, { size: 10, color: C.dim, alpha: span(run, 0.8, 1) })
}

function drawStrip(frame: Frame): void {
  const { ctx, on, t } = frame
  const strip = ease(on(1) * 2.5)
  const climb = on(2) * 58 + on(3) * 6
  box(ctx, LINE_X - 70, 34, 140, 290, { color: C.ink, alpha: 0.05 * strip, radius: 0 })
  seg(ctx, LINE_X - 70, 34, LINE_X - 70, 324, { color: C.mute, dash: [3, 5], alpha: strip })
  seg(ctx, LINE_X + 70, 34, LINE_X + 70, 324, { color: C.mute, dash: [3, 5], alpha: strip })
  text(ctx, "Re = 0", LINE_X - 70, 338, { size: 10, color: C.dim, alpha: strip })
  text(ctx, "Re = ½", LINE_X, 338, { size: 10, color: C.teal, alpha: strip })
  text(ctx, "Re = 1", LINE_X + 70, 338, { size: 10, color: C.dim, alpha: strip })
  const proved = ease(on(3))
  seg(ctx, LINE_X, 324, LINE_X, 34, { color: proved > 0 ? C.green : C.teal, width: lerp(1.5, 3.5, proved), p: ease(span(on(1), 0.1, 0.5)), glow: 16 * proved })
  for (const [index, zero] of ZEROS.entries()) {
    const y = 318 - (zero - climb) * 6
    if (y > 38 && y < 322) {
      const born = index < ZETA_ZEROS.length ? ease(span(on(1), 0.3 + index * 0.06, 0.45 + index * 0.06)) : 1
      dot(ctx, LINE_X, y, 4.5, { color: proved > 0 ? C.green : C.teal, alpha: born, glow: 8 })
      text(ctx, `½ + ${zero.toFixed(3)}i`, LINE_X + 14, y, { align: "left", size: 10, color: C.dim, alpha: born * (y > 50 && zero - (ZEROS[index - 1] ?? 0) > 2 ? 1 : 0) })
    }
  }
  if (on(2) > 0 && on(3) <= 0) {
    text(ctx, "trillions checked · none off the line", LINE_X, 20, { size: 11, color: C.amber, alpha: 0.7 + 0.3 * Math.sin(t * 4) })
  }
  if (proved > 0) {
    text(ctx, "all of them, proved", LINE_X, 20, { size: 12, color: C.green, alpha: proved })
    arrow(ctx, LINE_X, 60, LINE_X, 36, { color: C.green, width: 3, alpha: proved })
  }
}

const riemann: Explainer = {
  label: "The primes thinning out irregularly, then the zeros of the zeta function landing one after another on a single vertical line",
  scenes: [
    { caption: "The primes thin out, but not smoothly. The count wobbles around a simple guess.", seconds: 5 },
    { caption: "The zeta function's zeros encode the wobble. The first few all sit on one vertical line.", seconds: 5 },
    { caption: "Riemann, 1859: every zero is on that line. Trillions were checked. None was proved.", seconds: 5.5 },
    { caption: "November 2026: a 17.4-million-line Lean proof covers them all, forever up the line.", seconds: 5.5 },
  ],
  draw(frame) {
    drawPrimes(frame)
    drawStrip(frame)
    const done = frame.on(3)
    if (done > 0.5) {
      check(frame.ctx, 150, 60, 10, { p: span(done, 0.5, 0.8) })
      text(frame.ctx, "Re(ρ) = ½", 220, 60, { font: "serif", size: 20, color: C.green, alpha: span(done, 0.6, 0.9) })
    }
  },
}

/* ── VP versus VNP ────────────────────────────────────────────────────── */

const PICKS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const
const SIGNS = ["+", "−", "−", "+", "+", "−"]

const vpVnp: Explainer = {
  label: "A matrix with one entry picked from each row and column, summed with alternating signs for the determinant and all plus signs for the permanent",
  scenes: [
    { caption: "Take a grid of numbers. Pick one from each row and each column, multiply, and add up every way of picking.", seconds: 5.5 },
    { caption: "Determinant: alternate plus and minus. The cancellations allow a fast method.", seconds: 5 },
    { caption: "Permanent: the same sum with every sign a plus. No shortcut is known.", seconds: 5 },
    { caption: "VP ≠ VNP says none exists. Proved in Lean by two labs. No mathematician has read either proof.", seconds: 5.5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const appear = ease(on(0) * 3)
    const pick = PICKS[Math.floor(t * 1.3) % PICKS.length]
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const chosen = pick[row] === column
        box(ctx, 76 + column * 54, 92 + row * 54, 46, 46, { color: chosen ? C.teal : C.faint, alpha: appear * (chosen ? 0.9 : 1), radius: 6 })
        text(ctx, `a${"₁₂₃"[row]}${"₁₂₃"[column]}`, 99 + column * 54, 115 + row * 54, { font: "serif", size: 14, color: chosen ? C.bg : C.dim, alpha: appear })
      }
    }
    text(ctx, "one per row, one per column", 157, 276, { size: 11, color: C.dim, alpha: span(on(0), 0.4, 0.7) })
    const det = ease(on(1))
    const perm = ease(on(2))
    text(ctx, "det", 300, 118, { font: "serif", size: 20, align: "left", alpha: det })
    text(ctx, "perm", 300, 208, { font: "serif", size: 20, align: "left", alpha: perm })
    for (const [index, sign] of SIGNS.entries()) {
      const x = 370 + index * 40
      text(ctx, sign, x, 118, { size: 20, color: sign === "+" ? C.teal : C.rose, alpha: ease(span(on(1), index * 0.08, index * 0.08 + 0.2)) })
      text(ctx, "+", x, 208, { size: 20, color: C.teal, alpha: ease(span(on(2), index * 0.08, index * 0.08 + 0.2)) })
    }
    box(ctx, 300, 142, 30 + 20 * det, 10, { color: C.green, alpha: det, radius: 5 })
    text(ctx, "about n³ steps", 360, 147, { align: "left", size: 11, color: C.green, alpha: span(on(1), 0.6, 1) })
    box(ctx, 300, 232, 30 + 280 * perm, 10, { color: C.rose, alpha: perm, radius: 5, glow: 8 })
    text(ctx, "best known: exponential", 300, 258, { align: "left", size: 11, color: C.rose, alpha: span(on(2), 0.6, 1) })
    const end = ease(on(3))
    text(ctx, "VP ≠ VNP", 450, 310, { font: "serif", size: 30, color: C.amber, alpha: end })
    text(ctx, "claimed · machine-checked by its authors", 450, 338, { size: 10, color: C.dim, alpha: span(on(3), 0.5, 1) })
  },
}

/* ── Linear programming ───────────────────────────────────────────────── */

const CORNERS: readonly Point[] = [[90, 290], [70, 190], [120, 110], [215, 70], [300, 96], [335, 180], [290, 280]]
const ROUTE = [0, 1, 2, 3]

const linearProgramming: Explainer = {
  label: "A region cut out by straight constraints, a walker climbing from corner to corner toward the best one, and two step-count formulas",
  scenes: [
    { caption: "Linear programming: straight-line constraints cut out a region. The best answer is at a corner.", seconds: 5 },
    { caption: "The simplex method walks from corner to corner, always uphill.", seconds: 5 },
    { caption: "Every known guarantee on the number of steps also depends on how long the numbers are.", seconds: 5 },
    { caption: "The claim: a method whose step count depends only on the shape of the problem.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const cut = on(0)
    for (const [index, corner] of CORNERS.entries()) {
      const next = CORNERS[(index + 1) % CORNERS.length]
      const dx = (next[0] - corner[0]) * 0.35
      const dy = (next[1] - corner[1]) * 0.35
      seg(ctx, corner[0] - dx, corner[1] - dy, next[0] + dx, next[1] + dy, { color: C.mute, width: 1, p: ease(span(cut, index * 0.09, index * 0.09 + 0.25)) })
    }
    path(ctx, CORNERS, { fill: C.teal, alpha: 0.14 * ease(span(cut, 0.6, 1)), close: true })
    path(ctx, [...CORNERS, CORNERS[0]], { color: C.teal, width: 2, p: ease(span(cut, 0.6, 1)) })
    arrow(ctx, 352, 300, 342, 232, { color: C.amber, width: 2, p: ease(span(cut, 0.7, 1)) })
    text(ctx, "better", 342, 220, { size: 10, color: C.amber, alpha: span(cut, 0.8, 1) })
    const walked = ease(on(1)) * (ROUTE.length - 1)
    for (let step = 0; step < ROUTE.length - 1; step += 1) {
      const [ax, ay] = CORNERS[ROUTE[step]]
      const [bx, by] = CORNERS[ROUTE[step + 1]]
      seg(ctx, ax, ay, bx, by, { color: C.orange, width: 3.5, p: span(walked, step, step + 1), glow: 10 })
    }
    if (on(1) > 0) {
      const leg = Math.min(ROUTE.length - 2, Math.floor(walked))
      const [ax, ay] = CORNERS[ROUTE[leg]]
      const [bx, by] = CORNERS[ROUTE[leg + 1]]
      dot(ctx, lerp(ax, bx, walked - leg), lerp(ay, by, walked - leg), 7, { color: C.orange, glow: 14 })
    }
    if (on(1) >= 1) {
      text(ctx, "best corner", 215, 50, { size: 11, color: C.orange })
    }
    const bits = on(2)
    const claim = ease(on(3))
    text(ctx, "steps needed", 510, 96, { size: 11, color: C.dim, alpha: ease(bits * 3) })
    text(ctx, "poly(n, m, L)", 510, 136, { font: "serif", size: 22, alpha: ease(bits * 3) * lerp(1, 0.3, claim) })
    const digits = "3.14159265358979".slice(0, 4 + Math.floor(bits * 12))
    text(ctx, "L: how many digits the numbers have", 510, 166, { size: 10, color: C.rose, alpha: ease(bits * 3) * lerp(1, 0.3, claim) })
    text(ctx, digits, 510, 186, { size: 12, color: C.rose, alpha: ease(bits * 3) * lerp(1, 0.3, claim) })
    text(ctx, "poly(n, m)", 510, 236, { font: "serif", size: 26, color: C.orange, alpha: claim })
    text(ctx, "n variables, m constraints, nothing else", 510, 266, { size: 10, color: C.dim, alpha: span(on(3), 0.4, 1) })
  },
}

/* ── P versus NP ──────────────────────────────────────────────────────── */

const EXAMS: readonly Point[] = [[110, 100], [210, 70], [300, 120], [320, 220], [230, 290], [120, 270], [70, 180], [200, 180]]
const CLASHES: readonly Point[] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7], [2, 7], [4, 7], [1, 7], [5, 7], [3, 7]]
const SLOT_COLORS = [C.teal, C.amber, C.violet]
const TIMETABLE = [0, 1, 0, 1, 0, 1, 2, 2]

/** A backtracking search over the exams in a bad order, recorded step by step. */
function recordSearch(): (number | null)[][] {
  const order = [0, 6, 5, 4, 3, 2, 1, 7]
  const slots: (number | null)[] = EXAMS.map(() => null)
  const frames: (number | null)[][] = []
  const fits = (exam: number, slot: number) => CLASHES.every(([a, b]) => (a === exam ? slots[b] !== slot : b === exam ? slots[a] !== slot : true))
  const place = (depth: number): boolean => {
    if (depth === order.length) {
      return true
    }
    for (let slot = 0; slot < SLOT_COLORS.length; slot += 1) {
      if (fits(order[depth], slot)) {
        slots[order[depth]] = slot
        frames.push([...slots])
        if (place(depth + 1)) {
          return true
        }
        slots[order[depth]] = null
        frames.push([...slots])
      }
    }
    return false
  }
  place(0)
  return frames
}

const SEARCH = recordSearch()

const pVsNp: Explainer = {
  label: "Exams joined by clashes, a finished timetable checked link by link, then a search that keeps backing out of dead ends",
  scenes: [
    { caption: "Each dot is an exam. A line joins two exams that share a student. Three time slots.", seconds: 4.5 },
    { caption: "Checking a finished timetable is quick: look along every line for a clash.", seconds: 5 },
    { caption: "Finding one is a search. A choice that works early can dead-end later, and you back up.", seconds: 7 },
    { caption: "P = NP would mean finding is never fundamentally harder than checking. Nobody knows.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const appear = on(0)
    const verify = on(1)
    const search = on(2)
    const step = Math.min(SEARCH.length - 1, Math.floor(search * SEARCH.length))
    const slots = search > 0 ? SEARCH[step] : verify > 0 ? TIMETABLE : EXAMS.map(() => null)
    for (const [index, [a, b]] of CLASHES.entries()) {
      const checked = search <= 0 && verify > (index + 1) / (CLASHES.length + 1)
      seg(ctx, EXAMS[a][0], EXAMS[a][1], EXAMS[b][0], EXAMS[b][1], { color: checked ? C.green : C.mute, width: checked ? 2.5 : 1.5, p: ease(span(appear, 0.3, 0.8)) })
    }
    for (const [index, [x, y]] of EXAMS.entries()) {
      const slot = slots[index]
      dot(ctx, x, y, 13, { color: slot === null ? "#3f3f46" : SLOT_COLORS[slot], alpha: ease(span(appear, index * 0.06, index * 0.06 + 0.3)) })
    }
    for (const [slot, color] of SLOT_COLORS.entries()) {
      box(ctx, 400 + slot * 70, 60, 58, 22, { color, alpha: ease(appear), radius: 6 })
      text(ctx, `slot ${slot + 1}`, 429 + slot * 70, 71, { size: 10, color: C.bg, alpha: ease(appear), weight: 600 })
    }
    text(ctx, "check", 400, 130, { align: "left", size: 12, color: C.dim, alpha: ease(verify * 3) })
    box(ctx, 400, 144, 200, 8, { color: C.faint, radius: 4, alpha: ease(verify * 3) })
    box(ctx, 400, 144, Math.max(8, 28 * ease(verify)), 8, { color: C.green, radius: 4, alpha: ease(verify * 3) })
    text(ctx, `${CLASHES.length} looks`, 600, 130, { align: "right", size: 12, color: C.green, alpha: span(verify, 0.8, 1) })
    text(ctx, "find", 400, 190, { align: "left", size: 12, color: C.dim, alpha: ease(search * 3) })
    box(ctx, 400, 204, 200, 8, { color: C.faint, radius: 4, alpha: ease(search * 3) })
    box(ctx, 400, 204, Math.max(8, 200 * search), 8, { color: C.rose, radius: 4, alpha: ease(search * 3) })
    text(ctx, `${search > 0 ? step + 1 : 0} tries`, 600, 190, { align: "right", size: 12, color: C.rose, alpha: ease(search * 3) })
    const end = ease(on(3))
    text(ctx, "P ≟ NP", 500, 276, { font: "serif", size: 34, color: C.amber, alpha: end })
    text(ctx, "open since 1971", 500, 310, { size: 11, color: C.dim, alpha: span(on(3), 0.4, 1) })
  },
}

/* ── Structured lattices ──────────────────────────────────────────────── */

function gridPoint(a: number, b: number): Point {
  return [170 + a * 44 + b * 18, 180 + b * 38 - a * 6]
}

const EARLIER = Array.from({ length: 40 }, (_, index): Point => [372 + index * 5.8, 296 - 200 * (index / 39) ** 1.15])
const NEWER = Array.from({ length: 40 }, (_, index): Point => [372 + index * 5.8, 296 - 200 * (index / 39) ** 1.15 * lerp(1, 0.62, index / 39)])

const lattices: Explainer = {
  label: "A lattice with a target point and its nearest grid point, then two cost curves that separate only at sizes far beyond those in use",
  scenes: [
    { caption: "A lattice puzzle: given a stray point, find the nearest point of the grid. In two dimensions, easy.", seconds: 5 },
    { caption: "In hundreds of dimensions the search explodes. ML-KEM and ML-DSA rest on that.", seconds: 5 },
    { caption: "Anthropic reports a quantum algorithm whose cost grows more slowly as one dimension gets very large.", seconds: 5.5 },
    { caption: "At the sizes in use, reviewers estimate even 2¹⁰⁰⁰ quantum operations would fall short.", seconds: 5.5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const appear = on(0)
    const explode = on(1)
    for (let a = -4; a <= 4; a += 1) {
      for (let b = -4; b <= 4; b += 1) {
        const [x, y] = gridPoint(a, b)
        if (x > 16 && x < 340 && y > 40 && y < 326) {
          dot(ctx, x, y, 3, { color: C.dim, alpha: ease(span(appear, rand(a * 9 + b) * 0.5, 0.8)) })
        }
      }
    }
    const [nx, ny] = gridPoint(1, -1)
    const tx = nx + 13
    const ty = ny + 10
    dot(ctx, tx, ty, 5, { color: C.amber, alpha: ease(span(appear, 0.5, 0.7)), glow: 10 })
    seg(ctx, tx, ty, nx, ny, { color: C.green, width: 2, p: ease(span(appear, 0.75, 1)) })
    dot(ctx, nx, ny, 6, { color: C.green, ring: 2, alpha: ease(span(appear, 0.8, 1)) })
    if (explode > 0 && on(2) <= 0) {
      for (let ring = 0; ring < 4; ring += 1) {
        const size = ((t * 40 + ring * 45) % 180) + 10
        dot(ctx, tx, ty, size, { color: C.rose, ring: 1.5, alpha: 0.7 * (1 - size / 190) })
      }
    }
    const dims = Math.round(lerp(2, 512, ease(explode)))
    text(ctx, `${dims} dimensions`, 178, 344, { size: 14, font: "sans", weight: 600, alpha: ease(appear), color: explode > 0 ? C.rose : C.ink })
    const plot = ease(on(2) * 2)
    axes(ctx, 372, 296, 236, 210, plot)
    text(ctx, "cost", 372, 74, { align: "left", size: 10, color: C.dim, alpha: plot })
    text(ctx, "dimension →", 562, 312, { size: 10, color: C.dim, alpha: plot })
    path(ctx, EARLIER, { color: C.dim, width: 2, p: ease(span(on(2), 0.1, 0.6)) })
    path(ctx, NEWER, { color: C.orange, width: 2.6, p: ease(span(on(2), 0.4, 1)), glow: 8 })
    text(ctx, "earlier methods", 540, 96, { size: 10, color: C.dim, alpha: span(on(2), 0.5, 0.8) })
    text(ctx, "new", 596, 166, { size: 11, color: C.orange, alpha: span(on(2), 0.8, 1) })
    const real = ease(on(3))
    seg(ctx, 412, 296, 412, 96, { color: C.green, width: 2, dash: [4, 4], p: real })
    text(ctx, "sizes in use", 414, 84, { size: 10, color: C.green, alpha: real })
    text(ctx, "no gap here", 448, 262, { align: "left", size: 10, color: C.green, alpha: span(on(3), 0.5, 1) })
  },
}

/* ── Yang–Mills ───────────────────────────────────────────────────────── */

function latticeN(progress: number): number {
  return Math.round(lerp(3, 11, ease(progress)))
}

function drawLattice(ctx: Ctx, x: number, y: number, size: number, n: number, alpha: number): void {
  const cell = size / n
  for (let col = 0; col < n; col += 1) {
    for (let row = 0; row < n; row += 1) {
      const px = x + col * cell
      const py = y + row * cell
      box(ctx, px, py, cell - 1.2, cell - 1.2, { color: C.teal, line: 1.15, alpha: alpha * 0.85 })
      if (rand(col * 17 + row * 9) > 0.62) {
        const inset = cell * 0.22
        box(ctx, px + inset, py + inset, cell - inset * 2 - 1.2, cell - inset * 2 - 1.2, {
          color: C.teal, line: 1, alpha: alpha * 0.45,
        })
      }
    }
  }
}

const RG_X = 352
const RG_Y = 292
const RG_W = 248
const RG_H = 204
/** Inset on the IR end so the stroke stays right of the y-axis; run almost to the UV axis. */
const RG_PAD_L = 14
const RG_PAD_R = 4
const RG_PAD_Y = 16

const YM_RG: Point[] = Array.from({ length: 72 }, (_, index) => {
  const t = index / 71
  const logMu = 0.42 + t * 2.15
  const g = 1 / Math.sqrt(logMu)
  const gIR = 1 / Math.sqrt(0.42)
  const gUV = 1 / Math.sqrt(0.42 + 2.15)
  const u = (g - gUV) / (gIR - gUV)
  return [
    RG_X + RG_PAD_L + t * (RG_W - RG_PAD_L - RG_PAD_R),
    RG_Y - RG_PAD_Y - (0.12 + 0.88 * u) * (RG_H - 2 * RG_PAD_Y),
  ]
})

function clipRgPlot(ctx: Ctx, draw: () => void): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(RG_X + 1.2, RG_Y - RG_H + 1.2, RG_W - 1.2, RG_H - 1.2)
  ctx.clip()
  draw()
  ctx.restore()
}

function drawSpectrum(ctx: Ctx, x: number, alpha: number, gap: number): void {
  const levels = [292, 268, 188, 164, 142, 122]
  text(ctx, "energy", x, 86, { size: 10, color: C.dim, alpha, align: "left" })
  seg(ctx, x, 300, x, 96, { color: C.mute, width: 1.2, alpha })
  for (const [index, y] of levels.entries()) {
    const at = ease(span(alpha, index * 0.08, index * 0.08 + 0.25))
    const inGap = index === 1
    if (inGap) {
      seg(ctx, x + 10, y, x + 118, y, { color: C.rose, width: 1.4, dash: [4, 5], alpha: at * gap })
      continue
    }
    const isVacuum = index === 0
    seg(ctx, x + 10, y, x + 118, y, { color: isVacuum ? C.ink : C.violet, width: isVacuum ? 2.4 : 1.8, alpha: at })
  }
  const brace = ease(gap)
  seg(ctx, x + 132, 268, x + 132, 188, { color: C.rose, width: 2, alpha: brace })
  text(ctx, "Δ", x + 148, 228, { font: "serif", size: 22, color: C.rose, alpha: brace })
  text(ctx, "unproved", x + 148, 248, { size: 10, color: C.rose, alpha: brace * 0.9 })
  text(ctx, "vacuum", x + 64, 312, { size: 10, color: C.dim, alpha })
}

const yangMills: Explainer = {
  label: "A Wilson lattice shrinking toward the continuum, a one-loop RG running across the plot, a missing mass gap, and a tick on axioms that is not the physical theory",
  scenes: [
    { caption: "Yang–Mills starts on a lattice. Gross’s assessment takes the continuum as a scaling limit of Wilson lattice gauge theory.", seconds: 5 },
    { caption: "A one-loop running is in the assessment. The OPE is not matched to perturbation theory, and the RG coefficients are not explicit.", seconds: 6 },
    { caption: "Clay asks for a mass gap: a finite distance from the vacuum to the lightest excitation. Not claimed, not proved.", seconds: 5 },
    { caption: "Axioms can be checked. That is not the Yang–Mills of physics. Lean is the wrong certificate.", seconds: 5.5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const lattice = ease(on(0))
    const n = latticeN(ease(span(on(0), 0.15, 1)))
    const fadeLattice = 1 - 0.55 * ease(on(3))
    drawLattice(ctx, 28, 72, 250, n, lattice * fadeLattice)
    text(ctx, "lattice", 153, 52, { size: 11, color: C.dim, alpha: lattice * fadeLattice })
    text(ctx, `a → 0  ·  ${n}×${n}`, 153, 338, { size: 12, color: C.teal, alpha: lattice * fadeLattice })

    const rg = on(1) * (1 - ease(on(2)))
    const axesOn = ease(rg * 3)
    axes(ctx, RG_X, RG_Y, RG_W, RG_H, axesOn)
    text(ctx, "g", RG_X, RG_Y - RG_H - 12, { align: "left", size: 10, color: C.dim, alpha: axesOn })
    text(ctx, "log μ →", RG_X + RG_W - 4, RG_Y + 18, { size: 10, color: C.dim, alpha: axesOn })
    clipRgPlot(ctx, () => {
      path(ctx, YM_RG, { color: C.orange, width: 2.4, dash: [5, 6], p: Math.min(1, ease(rg) / 0.62), alpha: 0.85 })
    })
    const labels = span(rg, 0.35, 0.75)
    text(ctx, "IR", RG_X + 22, RG_Y - 14, { size: 11, color: C.dim, alpha: labels })
    text(ctx, "Λ", RG_X + 22, RG_Y + 18, { font: "serif", size: 14, color: C.dim, alpha: labels })
    text(ctx, "UV", RG_X + RG_W - 16, RG_Y - 14, { size: 11, color: C.dim, alpha: labels })
    text(ctx, "one-loop", 528, 168, { size: 12, color: C.orange, alpha: span(rg, 0.45, 0.85) })
    text(ctx, "OPE ≟ PT", 528, 188, { size: 11, color: C.amber, alpha: span(rg, 0.6, 1) })

    const spec = on(2) * (1 - ease(on(3)))
    drawSpectrum(ctx, 360, spec, on(2))

    const verdict = ease(on(3))
    const rows = [
      ["Axioms", "checked", C.green],
      ["OPE vs perturbation", "unmatched", C.amber],
      ["RG coefficients", "not explicit", C.amber],
      ["Mass gap Δ", "unproved", C.rose],
    ] as const
    for (const [index, [label, verdictLabel, color]] of rows.entries()) {
      const at = ease(span(verdict, index * 0.12, index * 0.12 + 0.35))
      const y = 108 + index * 52
      box(ctx, 348, y - 18, 260, 42, { color: C.faint, alpha: at * 0.9, radius: 6 })
      if (index === 0) {
        check(ctx, 372, y, 8, { alpha: at })
      } else {
        dot(ctx, 372, y, 5, { color, alpha: at, ring: 2 })
      }
      text(ctx, label, 394, y - 7, { align: "left", size: 13, alpha: at })
      text(ctx, verdictLabel, 394, y + 10, { align: "left", size: 11, color, alpha: at })
    }
  },
}

export { eth, lattices, linearProgramming, matrixMult, pVsNp, riemann, uniqueGames, vpVnp, yangMills }
