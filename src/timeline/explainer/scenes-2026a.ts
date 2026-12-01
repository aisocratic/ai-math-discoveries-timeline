/** Films for February to September 2026. */

import { axes, box, C, check, dot, ease, lerp, meter, path, rand, seg, span, text } from "./kit"
import type { Explainer, Frame, Point } from "./kit"

const TAU = Math.PI * 2

/* ── Knuth's cycles ───────────────────────────────────────────────────── */

const M = 3
const POINTS = M ** 3
/**
 * A real decomposition for m = 3, found by search: for each vertex (i, j, k) in
 * row-major order, the axis each of the three tours leaves along. Every tour
 * visits all 27 vertices once, and every arc belongs to exactly one tour.
 */
const TOURS = ["021210102220202022102021210", "110101011101011110021210102", "202022220012120201210102021"]
const TOUR_COLORS = [C.teal, C.orange, C.violet]

type Vertex = readonly [number, number, number]

function vertexAt(index: number): Vertex {
  return [Math.floor(index / (M * M)), Math.floor(index / M) % M, index % M]
}

function project([i, j, k]: Vertex): Point {
  return [150 + i * 105 + k * 52, 288 - j * 92 - k * 34]
}

function stepFrom(index: number, axis: number): { next: number; wraps: boolean } {
  const vertex = [...vertexAt(index)]
  const wraps = vertex[axis] === M - 1
  vertex[axis] = (vertex[axis] + 1) % M
  return { next: vertex[0] * M * M + vertex[1] * M + vertex[2], wraps }
}

/** The 27 arcs of one tour, in the order the tour walks them from the origin. */
function walk(tour: string): { from: number; axis: number; wraps: boolean }[] {
  const arcs = []
  let at = 0
  for (let step = 0; step < POINTS; step += 1) {
    const axis = Number(tour[at])
    const { next, wraps } = stepFrom(at, axis)
    arcs.push({ from: at, axis, wraps })
    at = next
  }
  return arcs
}

const WALKS = TOURS.map((tour) => walk(tour))
const AXIS_STEP: readonly Point[] = [[105, 0], [0, -92], [52, -34]]

/** One arc: a full edge, or a stub that leaves the cube and re-enters opposite when it wraps. */
function drawArc(frame: Frame, from: number, axis: number, wraps: boolean, color: string, p: number, alpha: number): void {
  const [x, y] = project(vertexAt(from))
  const [dx, dy] = AXIS_STEP[axis]
  if (!wraps) {
    seg(frame.ctx, x, y, x + dx, y + dy, { color, width: 2.2, p, alpha })
    return
  }
  const [tx, ty] = project(vertexAt(stepFrom(from, axis).next))
  seg(frame.ctx, x, y, x + dx * 0.3, y + dy * 0.3, { color, width: 2.2, p: span(p, 0, 0.5), alpha, dash: [2, 4] })
  seg(frame.ctx, tx - dx * 0.3, ty - dy * 0.3, tx, ty, { color, width: 2.2, p: span(p, 0.5, 1), alpha, dash: [2, 4] })
}

function drawTour(frame: Frame, tour: number): void {
  const run = frame.on(tour + 1)
  if (run <= 0) {
    return
  }
  const reach = ease(run) * POINTS
  const settled = frame.scene > tour + 1 ? (frame.scene === 4 ? 0.9 : 0.28) : 1
  for (const [step, arc] of WALKS[tour].entries()) {
    drawArc(frame, arc.from, arc.axis, arc.wraps, TOUR_COLORS[tour], span(reach, step, step + 1), settled)
  }
  if (run < 1) {
    const head = WALKS[tour][Math.min(POINTS - 1, Math.floor(reach))]
    const [x, y] = project(vertexAt(head.from))
    dot(frame.ctx, x, y, 7, { color: TOUR_COLORS[tour], glow: 14 })
    text(frame.ctx, `${Math.min(POINTS, Math.ceil(reach))} / ${POINTS} visited`, 548, 60, { color: TOUR_COLORS[tour], size: 13 })
  }
}

const knuth: Explainer = {
  label: "A three by three by three grid of points whose arrows are split into three tours, each visiting every point once",
  scenes: [
    { caption: "Knuth's grid: m³ points, here 27. Each has three arrows out, one along each axis, wrapping round.", seconds: 4.5 },
    { caption: "Tour one takes one arrow at every point and visits all 27 exactly once.", seconds: 5 },
    { caption: "Tour two does the same, using only arrows the first left over.", seconds: 4.5 },
    { caption: "The arrows that remain must also form a single tour. They do.", seconds: 4.5 },
    { caption: "Every arrow used once. Claude found a rule that does this for every odd m.", seconds: 4.5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const appear = on(0)
    const dim = 1 - ease(on(1) * 3)
    for (let index = 0; index < POINTS; index += 1) {
      for (let axis = 0; axis < M; axis += 1) {
        const { wraps } = stepFrom(index, axis)
        drawArc(frame, index, axis, wraps, C.mute, ease(span(appear, 0.2, 0.7)), 0.25 + 0.5 * dim)
      }
    }
    for (let tour = 0; tour < M; tour += 1) {
      drawTour(frame, tour)
    }
    for (let index = 0; index < POINTS; index += 1) {
      const [x, y] = project(vertexAt(index))
      dot(ctx, x, y, 4, { color: C.ink, alpha: ease(span(appear, index * 0.015, index * 0.015 + 0.2)) })
    }
    const [x, y] = project([1, 1, 1])
    const show = ease(span(appear, 0.65, 0.85)) * dim
    for (const [axis, [dx, dy]] of AXIS_STEP.entries()) {
      seg(ctx, x, y, x + dx, y + dy, { color: TOUR_COLORS[axis], width: 3, alpha: show, glow: 8 })
    }
    for (const [tour, color] of TOUR_COLORS.entries()) {
      const done = on(tour + 1) >= 1
      box(ctx, 500, 96 + tour * 26, 12, 12, { color, alpha: on(tour + 1) > 0 ? 1 : 0.2 })
      text(ctx, `tour ${tour + 1}${done ? "  ✓" : ""}`, 520, 102 + tour * 26, { align: "left", size: 12, color: done ? C.ink : C.dim, alpha: ease(appear) })
    }
  },
}

/* ── Unit distance ────────────────────────────────────────────────────── */

const SIDE = 5
const UNIT = 44
const GRID: readonly Point[] = Array.from({ length: SIDE * SIDE }, (_, index): Point => [80 + (index % SIDE) * UNIT, 92 + Math.floor(index / SIDE) * UNIT])
const SCATTER: readonly Point[] = GRID.map((_, index) => [60 + rand(index + 7) * 220, 76 + rand(index + 90) * 210])

function unitPairs(points: readonly Point[]): [number, number][] {
  const pairs: [number, number][] = []
  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const gap = Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1])
      if (Math.abs(gap - UNIT) < 1.6) {
        pairs.push([a, b])
      }
    }
  }
  return pairs
}

const SCATTER_PAIRS = unitPairs(SCATTER)
const GRID_PAIRS = unitPairs(GRID)

function drawGrowth(frame: Frame): void {
  const { ctx, on } = frame
  const plot = ease(on(2))
  const beat = on(3)
  axes(ctx, 372, 300, 230, 220, plot)
  text(ctx, "points →", 560, 316, { size: 10, color: C.dim, alpha: plot })
  text(ctx, "unit pairs", 372, 68, { size: 10, color: C.dim, alpha: plot, align: "left" })
  path(ctx, [[372, 300], [590, 150]], { fill: undefined, color: C.teal, width: 2, p: plot })
  text(ctx, "grid", 596, 142, { color: C.teal, size: 11, alpha: plot, align: "right" })
  path(ctx, [[372, 300], [590, 138]], { color: C.dim, width: 1, dash: [3, 5], p: span(on(2), 0.5, 1) })
  text(ctx, "conjectured ceiling", 530, 232, { color: C.dim, size: 10, alpha: span(on(2), 0.7, 1) })
  path(ctx, [[372, 300], [590, 92]], { color: C.orange, width: 2.6, p: ease(beat), glow: 10 })
  text(ctx, "2026: more than n^1.014", 486, 82, { color: C.orange, size: 12, alpha: span(beat, 0.6, 1) })
  text(ctx, "slopes exaggerated", 536, 340, { color: C.mute, size: 9, alpha: span(beat, 0.6, 1) })
}

const unitDistance: Explainer = {
  label: "Scattered points with few unit-length pairs, then a grid with many, then a growth curve beating the conjectured limit",
  scenes: [
    { caption: "Scatter some points. Join every pair that is exactly one unit apart.", seconds: 4 },
    { caption: "Line them up in a grid and the count jumps.", seconds: 4.5 },
    { caption: "Erdős, 1946: as the points multiply, nothing beats a grid by more than a hair.", seconds: 5 },
    { caption: "An OpenAI model found point sets that beat it by a polynomial factor.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const order = ease(on(1) * 1.6)
    const loose = on(0)
    for (const [index, [a, b]] of SCATTER_PAIRS.entries()) {
      seg(ctx, SCATTER[a][0], SCATTER[a][1], SCATTER[b][0], SCATTER[b][1], { color: C.teal, width: 2, p: span(loose, 0.5 + index * 0.1, 0.7 + index * 0.1), alpha: 1 - order })
    }
    const lit = Math.floor(span(on(1), 0.55, 1) * GRID_PAIRS.length)
    for (const [index, [a, b]] of GRID_PAIRS.entries()) {
      if (index < lit) {
        seg(ctx, GRID[a][0], GRID[a][1], GRID[b][0], GRID[b][1], { color: C.teal, width: 2 })
      }
    }
    for (const [index, [sx, sy]] of SCATTER.entries()) {
      dot(ctx, lerp(sx, GRID[index][0], order), lerp(sy, GRID[index][1], order), 4.5, { alpha: ease(span(loose, index * 0.012, index * 0.012 + 0.2)) })
    }
    const count = on(1) > 0.55 ? lit : Math.floor(span(loose, 0.5, 1) * SCATTER_PAIRS.length)
    text(ctx, `${count} unit pairs`, 168, 318, { size: 16, font: "sans", weight: 600, color: C.teal, alpha: span(loose, 0.4, 0.6) })
    seg(ctx, 80, 60, 80 + UNIT, 60, { color: C.dim, width: 1.5, alpha: ease(loose) })
    text(ctx, "1 unit", 80 + UNIT + 8, 60, { align: "left", size: 10, color: C.dim, alpha: ease(loose) })
    drawGrowth(frame)
  },
}

/* ── HAWK ─────────────────────────────────────────────────────────────── */

function latticePoint(a: number, b: number): Point {
  return [210 + a * 46 + b * 14, 180 + b * 40 - a * 8]
}

function drawLattice(frame: Frame, appear: number, fold: number): void {
  for (let a = -5; a <= 5; a += 1) {
    for (let b = -4; b <= 4; b += 1) {
      const [x, y] = latticePoint(a, b)
      if (x > 16 && x < 404 && y > 36 && y < 330) {
        const mirrored = a + b > 0 ? 1 - 0.8 * fold : 1
        dot(frame.ctx, x, y, 3, { color: C.dim, alpha: ease(span(appear, rand(a * 11 + b) * 0.6, 1)) * mirrored })
      }
    }
  }
}

const hawk: Explainer = {
  label: "A lattice with a short secret basis and a long public one, then a symmetry halving the search, then the attack cost dropping",
  scenes: [
    { caption: "A lattice: a regular grid of points. HAWK's has hundreds of dimensions; here are two.", seconds: 4 },
    { caption: "The secret key is a short, tidy pair of steps. The public key describes the same grid with long, skewed ones.", seconds: 5.5 },
    { caption: "Claude found a symmetry: the lattice mirrors itself, so half the dimensions are enough.", seconds: 5 },
    { caption: "Recovering a key drops from 2⁶⁴ operations to 2³⁸: under four hours on one server.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const fold = ease(on(2))
    drawLattice(frame, on(0), fold)
    const [ox, oy] = latticePoint(0, 0)
    const keys = on(1)
    const short = ease(span(keys, 0, 0.3))
    const long = ease(span(keys, 0.45, 0.8))
    for (const [a, b] of [[1, 0], [0, 1]] as const) {
      const [x, y] = latticePoint(a, b)
      seg(ctx, ox, oy, x, y, { color: C.green, width: 3, p: short, glow: 8 })
    }
    for (const [a, b] of [[4, 1], [3, 1]] as const) {
      const [x, y] = latticePoint(a, b)
      seg(ctx, ox, oy, x, y, { color: C.amber, width: 2, p: long })
    }
    text(ctx, "secret: short", ox + 58, oy + 52, { color: C.green, size: 11, alpha: short })
    text(ctx, "public: long", ox + 150, oy + 44, { color: C.amber, size: 11, alpha: long })
    dot(ctx, ox, oy, 5, { color: C.ink, alpha: ease(on(0)) })
    const [mx1, my1] = latticePoint(4, -4)
    const [mx2, my2] = latticePoint(-4, 4)
    seg(ctx, mx2, my2, mx1, my1, { color: C.violet, width: 2, dash: [6, 6], p: fold, glow: 8 })
    text(ctx, "dimension n → n/2 + 1", 210, 344, { color: C.violet, size: 12, alpha: fold })
    const cost = on(3)
    const drop = ease(span(cost, 0.3, 0.9))
    text(ctx, "cost of key recovery", 520, 74, { color: C.dim, size: 11, alpha: ease(cost * 3) })
    box(ctx, 462, 300 - 192, 44, 192, { color: C.mute, alpha: ease(cost * 3), radius: 4 })
    text(ctx, "2⁶⁴", 484, 96, { font: "serif", size: 16, alpha: ease(cost * 3) })
    const height = lerp(192, 114, drop)
    box(ctx, 534, 300 - height, 44, height, { color: C.rose, alpha: ease(cost * 3), radius: 4, glow: 10 * drop })
    text(ctx, drop > 0.95 ? "2³⁸" : "2⁶⁴", 556, 288 - height, { font: "serif", size: 16, color: C.rose, alpha: ease(cost * 3) })
    text(ctx, "before", 484, 316, { size: 10, color: C.dim, alpha: ease(cost * 3) })
    text(ctx, "after", 556, 316, { size: 10, color: C.rose, alpha: ease(cost * 3) })
  },
}

/* ── AES ──────────────────────────────────────────────────────────────── */

const ROUNDS = 10
const REACHED = 7

const aes: Explainer = {
  label: "The ten rounds of AES, an attack reaching through seven of them, and the last three standing",
  scenes: [
    { caption: "AES scrambles each block of data in ten rounds.", seconds: 4 },
    { caption: "An attack is measured by how many rounds it can see through.", seconds: 4.5 },
    { caption: "Seven rounds: 200 to 800 times faster than before. It still needs about 2¹⁰⁵ chosen messages.", seconds: 5 },
    { caption: "Rounds eight to ten stand. Full AES is untouched.", seconds: 4.5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const build = on(0)
    const reach = ease(on(1)) * REACHED
    const safe = ease(on(3))
    for (let round = 0; round < ROUNDS; round += 1) {
      const x = 46 + round * 56
      const at = ease(span(build, round * 0.07, round * 0.07 + 0.2))
      const broken = round < reach
      const standing = round >= REACHED && safe > 0
      box(ctx, x, 120, 44, 100, { color: standing ? C.green : broken ? C.rose : C.mute, line: 1.5, alpha: at, radius: 6, glow: standing ? 12 * safe : 0 })
      for (let cell = 0; cell < 16; cell += 1) {
        const flicker = broken ? 0.25 : 0.35 + 0.5 * rand(Math.floor(t * 4) + cell * 13 + round * 7)
        box(ctx, x + 6 + (cell % 4) * 8.5, 142 + Math.floor(cell / 4) * 8.5, 6.5, 6.5, { color: broken ? C.rose : C.teal, alpha: at * flicker, radius: 1 })
      }
      text(ctx, String(round + 1), x + 22, 204, { size: 11, color: C.dim, alpha: at })
    }
    text(ctx, "message in →", 46, 96, { align: "left", size: 11, color: C.dim, alpha: ease(build) })
    text(ctx, "→ ciphertext out", 594, 96, { align: "right", size: 11, color: C.dim, alpha: ease(build) })
    seg(ctx, 46, 244, 46 + REACHED * 56 - 12, 244, { color: C.rose, width: 3, p: ease(on(1)), glow: 8 })
    text(ctx, "attack reaches 7 rounds", 46, 264, { align: "left", color: C.rose, size: 12, alpha: span(on(1), 0.7, 1) })
    const cost = ease(on(2))
    text(ctx, "2¹⁰⁵ chosen messages: far beyond practical", 46, 300, { align: "left", size: 13, alpha: cost, font: "serif" })
    text(ctx, "untouched", 46 + 8.5 * 56, 244, { color: C.green, size: 12, alpha: safe })
  },
}

/* ── Complex structures on the six-sphere ─────────────────────────────── */

const SPHERES = [
  { name: "S²", verdict: "yes" },
  { name: "S⁴", verdict: "no" },
  { name: "S⁶", verdict: "?" },
  { name: "S⁸", verdict: "no" },
  { name: "S¹⁰", verdict: "no" },
] as const

function drawGlobe(frame: Frame, alpha: number): void {
  const { ctx, t } = frame
  const cx = 150
  const cy = 176
  const radius = 96
  dot(ctx, cx, cy, radius, { color: C.teal, ring: 1.5, alpha })
  for (let band = 1; band < 6; band += 1) {
    const y = cy - radius + (band * radius * 2) / 6
    const half = Math.sqrt(radius ** 2 - (y - cy) ** 2)
    ctx.save()
    ctx.globalAlpha = alpha * 0.5
    ctx.strokeStyle = C.teal
    ctx.beginPath()
    ctx.ellipse(cx, y, half, half * 0.22, 0, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }
  for (let meridian = 0; meridian < 6; meridian += 1) {
    const phase = Math.cos(t * 0.5 + (meridian * Math.PI) / 6)
    ctx.save()
    ctx.globalAlpha = alpha * 0.5
    ctx.strokeStyle = C.teal
    ctx.beginPath()
    ctx.ellipse(cx, cy, Math.abs(phase) * radius, radius, 0, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }
}

const sixSphere: Explainer = {
  label: "A rotating sphere with a coordinate grid, then a row of spheres by dimension with only the six-sphere undecided",
  scenes: [
    { caption: "The ordinary sphere can be covered with complex coordinates that agree wherever patches overlap.", seconds: 4.5 },
    { caption: "In higher dimensions almost every sphere refuses, for reasons known since the 1950s.", seconds: 5 },
    { caption: "One case was left: six dimensions. Hopf raised it in 1947.", seconds: 4.5 },
    { caption: "August 2026: a construction written by Claude. September: a 25-page human proof.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    drawGlobe(frame, ease(on(0)))
    text(ctx, "z = x + iy", 150, 300, { font: "serif", size: 17, alpha: ease(span(on(0), 0.4, 0.7)), color: C.teal })
    const row = on(1)
    const claim = on(3)
    for (const [index, sphere] of SPHERES.entries()) {
      const at = ease(span(row, index * 0.15, index * 0.15 + 0.25))
      const y = 76 + index * 52
      const open = sphere.verdict === "?"
      const solved = open && claim > 0.35
      const color = sphere.verdict === "yes" || solved ? C.green : open ? C.amber : C.mute
      const pulse = open && on(2) > 0 && !solved ? 0.6 + 0.4 * Math.sin(t * 5) : 1
      box(ctx, 330, y - 20, 260, 40, { color, line: open ? 2 : 1, alpha: at * pulse, radius: 8, glow: open ? 12 * on(2) : 0 })
      text(ctx, sphere.name, 366, y, { font: "serif", size: 19, alpha: at })
      const label = solved ? (claim > 0.75 ? "yes: expert-checked" : "yes: claimed") : sphere.verdict === "?" ? "open since 1947" : sphere.verdict === "yes" ? "complex structure" : "impossible"
      text(ctx, label, 400, y, { align: "left", size: 12, color, alpha: at })
    }
    const years = on(2)
    if (years > 0 && claim <= 0) {
      text(ctx, String(Math.round(lerp(1947, 2026, ease(years)))), 150, 340, { size: 16, font: "sans", weight: 600, color: C.amber })
    }
  },
}

/* ── Fermat's Last Theorem ────────────────────────────────────────────── */

const CELL = 15

function drawSquare(frame: Frame, x: number, y: number, side: number, color: string, alpha: number): void {
  for (let index = 0; index < side * side; index += 1) {
    box(frame.ctx, x + (index % side) * CELL, y - (Math.floor(index / side) + 1) * CELL, CELL - 2, CELL - 2, { color, alpha, radius: 2 })
  }
}

const MILESTONES = 36

const fermat: Explainer = {
  label: "Squares that add up to a square, higher powers that never do, then agents filling in a formal proof",
  scenes: [
    { caption: "Nine plus sixteen is twenty-five: two squares can add up to a square.", seconds: 4 },
    { caption: "With cubes, or any higher power, it never works. Fermat said so in 1637; Wiles proved it in 1994.", seconds: 5 },
    { caption: "Claude agents rewrote the whole proof for a computer to check: 13 million lines of Lean in 11 days.", seconds: 5.5 },
    { caption: "Two months later: 1,000 agents on a public model, 30 hours, seven times shorter.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const squares = on(0)
    const away = 1 - ease(on(2) * 3)
    drawSquare(frame, 60, 190, 3, C.teal, ease(span(squares, 0, 0.25)) * away)
    text(ctx, "+", 122, 160, { size: 22, alpha: ease(span(squares, 0.2, 0.4)) * away })
    drawSquare(frame, 142, 190, 4, C.violet, ease(span(squares, 0.25, 0.5)) * away)
    text(ctx, "=", 220, 160, { size: 22, alpha: ease(span(squares, 0.5, 0.65)) * away })
    drawSquare(frame, 240, 190, 5, C.amber, ease(span(squares, 0.6, 0.9)) * away)
    text(ctx, "3² + 4² = 5²", 190, 222, { font: "serif", size: 19, alpha: ease(span(squares, 0.7, 1)) * away })
    const powers = on(1)
    for (const [index, power] of ["³", "⁴", "⁵", "ⁿ"].entries()) {
      const at = ease(span(powers, index * 0.18, index * 0.18 + 0.2)) * away
      text(ctx, `a${power} + b${power} ≠ c${power}`, 480, 92 + index * 44, { font: "serif", size: index === 3 ? 22 : 18, alpha: at, color: index === 3 ? C.rose : C.ink })
    }
    const build = on(2)
    if (build > 0) {
      const done = Math.floor(ease(build) * MILESTONES)
      for (let index = 0; index < MILESTONES; index += 1) {
        const x = 70 + (index % 12) * 26
        const y = 96 + Math.floor(index / 12) * 44 + (index % 2) * 12
        const lit = index < done
        if (index % 12 !== 11) {
          seg(ctx, x, y, x + 26, y + (index % 2 ? -12 : 12), { color: lit ? C.dim : C.faint, width: 1 })
        }
        dot(ctx, x, y, 6, { color: lit ? [C.teal, C.violet, C.amber][Math.floor(index / 12)] : C.faint, glow: lit ? 6 : 0 })
      }
      text(ctx, `${(ease(build) * 13).toFixed(1)}M lines of Lean`, 430, 110, { align: "left", size: 17, font: "sans", weight: 600 })
      text(ctx, `day ${Math.max(1, Math.ceil(build * 11))} of 11`, 430, 138, { align: "left", size: 12, color: C.dim })
      if (build >= 1) {
        check(ctx, 440, 172, 8)
        text(ctx, "kernel accepts", 458, 172, { align: "left", size: 12, color: C.green })
      }
    }
    const rerun = ease(on(3))
    text(ctx, "September: 11 days", 70, 262, { align: "left", size: 11, color: C.dim, alpha: rerun })
    meter(ctx, 70, 276, 500, rerun, C.mute, rerun)
    text(ctx, "November: 30 hours", 70, 306, { align: "left", size: 11, color: C.teal, alpha: rerun })
    meter(ctx, 70, 320, 500, (rerun * 30) / (11 * 24), C.teal, rerun)
  },
}

/* ── Navier–Stokes ────────────────────────────────────────────────────── */

const PARTICLES = 260
const SWARM_COLUMNS = 40
const SWARM_ROWS = 25

function drawVortex(frame: Frame): void {
  const { ctx, on, t } = frame
  const push = ease(on(0))
  const tighten = ease(on(1))
  const blow = on(2)
  const fade = 1 - 0.75 * ease(on(3))
  for (let index = 0; index < PARTICLES; index += 1) {
    const base = 20 + rand(index) * 130
    const radius = Math.max(3, base * lerp(1, 0.3 + 0.45 * rand(index + 500), tighten) * (1 - 0.6 * ease(blow)))
    const speed = push * (40 / (radius + 6)) * (1 + 5 * tighten + 30 * blow)
    const angle = rand(index + 900) * TAU + t * speed * 0.35
    const tail = angle - Math.min(1.1, speed * 0.09)
    const hot = Math.min(1, speed / 14)
    const color = hot > 0.6 ? C.orange : hot > 0.3 ? C.amber : C.blue
    const x = 190 + radius * Math.cos(angle)
    const y = 180 + radius * Math.sin(angle) * 0.82
    seg(ctx, 190 + radius * Math.cos(tail), 180 + radius * Math.sin(tail) * 0.82, x, y, { color, width: 1.2, alpha: fade * 0.45 })
    dot(ctx, x, y, 1.7, { color, alpha: fade * (0.45 + 0.5 * hot) })
  }
  if (blow > 0) {
    dot(ctx, 190, 180, 6 + 60 * ease(blow), { color: C.ink, alpha: 0.5 * (1 - blow) * fade, glow: 40 })
    dot(ctx, 190, 180, 5, { color: C.ink, glow: 26, alpha: fade })
  }
}

function drawSpeed(frame: Frame): void {
  const { ctx, on } = frame
  const fade = 1 - ease(on(3) * 2)
  const drawn = on(0) * 0.25 + on(1) * 0.4 + on(2) * 0.35
  axes(ctx, 400, 290, 200, 190, ease(on(0)) * fade)
  text(ctx, "top speed", 400, 88, { align: "left", size: 10, color: C.dim, alpha: ease(on(0)) * fade })
  text(ctx, "time →", 566, 306, { size: 10, color: C.dim, alpha: ease(on(0)) * fade })
  const curve: Point[] = Array.from({ length: 60 }, (_, index) => {
    const x = index / 59
    return [400 + x * 176, 290 - Math.min(186, 14 / (1.02 - x))]
  })
  path(ctx, curve, { color: C.orange, width: 2.5, p: drawn, alpha: fade, glow: 8 })
  seg(ctx, 580, 290, 580, 100, { color: C.rose, width: 1, dash: [3, 5], alpha: on(2) * fade })
  text(ctx, "∞", 580, 86, { color: C.rose, size: 20, font: "serif", alpha: span(on(2), 0.5, 1) * fade })
}

function drawSwarm(frame: Frame): void {
  const run = frame.on(3)
  if (run <= 0) {
    return
  }
  const appear = ease(run * 3)
  for (let index = 0; index < SWARM_COLUMNS * SWARM_ROWS; index += 1) {
    const lit = rand(index + 31) < ease(span(run, 0.1, 0.95))
    frame.ctx.globalAlpha = appear * (lit ? 0.95 : 0.22)
    frame.ctx.fillStyle = lit ? C.green : C.mute
    frame.ctx.fillRect(322 + (index % SWARM_COLUMNS) * 7, 96 + Math.floor(index / SWARM_COLUMNS) * 7, 5.4, 5.4)
  }
  frame.ctx.globalAlpha = 1
  text(frame.ctx, "each square: ten agents", 322, 84, { align: "left", size: 10, color: C.dim, alpha: appear })
  text(frame.ctx, `hour ${Math.round(ease(span(run, 0.1, 0.95)) * 88)} of 88`, 322, 292, { align: "left", size: 17, font: "sans", weight: 600, alpha: appear })
  text(frame.ctx, "640,000 lines of Lean", 602, 292, { align: "right", size: 12, color: C.green, alpha: span(run, 0.9, 1) })
}

const navierStokes: Explainer = {
  label: "A fluid at rest being pushed into a vortex that tightens until its speed diverges, then a swarm of agents lighting up",
  scenes: [
    { caption: "A fluid at rest. Push it with a smooth, gentle force.", seconds: 4 },
    { caption: "A vortex forms, spirals inward and stretches. The tighter it gets, the faster it spins.", seconds: 5 },
    { caption: "Blowup: in finite time the speed passes every bound. The smooth equations break down.", seconds: 5 },
    { caption: "OpenAI reports about 10,000 agents and 88 hours to find the force and prove it.", seconds: 5.5 },
  ],
  draw(frame) {
    drawVortex(frame)
    drawSpeed(frame)
    drawSwarm(frame)
  },
}

export { aes, fermat, hawk, knuth, navierStokes, sixSphere, unitDistance }
