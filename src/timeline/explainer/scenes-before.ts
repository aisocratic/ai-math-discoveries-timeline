/** Films for the discoveries made before language models: 1976 to 2022. */

import { box, C, check, dot, ease, lerp, meter, path, rand, seg, span, text } from "./kit"
import type { Ctx, Explainer, Frame, Point } from "./kit"

/* ── Four colours ─────────────────────────────────────────────────────── */

interface Region {
  r0: number
  r1: number
  a0: number
  a1: number
}

const TAU = Math.PI * 2
const MAP_X = 180
const MAP_Y = 180
const PAINT = [C.teal, C.amber, C.violet, C.rose]

function ringOf(count: number, r0: number, r1: number, offset: number): Region[] {
  return Array.from({ length: count }, (_, index) => ({
    r0,
    r1,
    a0: offset + (index * TAU) / count,
    a1: offset + ((index + 1) * TAU) / count,
  }))
}

/** A hub, five countries around it and seven around those. */
const REGIONS: readonly Region[] = [{ r0: 0, r1: 42, a0: 0, a1: TAU }, ...ringOf(5, 42, 96, -0.4), ...ringOf(7, 96, 150, 0.2)]
/** One valid colouring, and the order the film paints it in. */
const FOUR = [0, 1, 2, 1, 2, 3, 0, 3, 0, 3, 0, 1, 2]
/** The same start with only three colours: the last inner country has no colour left. */
const THREE = [0, 1, 2, 1, 2]
const STUCK = 5

function regionPath(ctx: Ctx, region: Region): void {
  ctx.beginPath()
  ctx.arc(MAP_X, MAP_Y, region.r1, region.a0, region.a1)
  if (region.r0 > 0) {
    ctx.arc(MAP_X, MAP_Y, region.r0, region.a1, region.a0, true)
  }
  ctx.closePath()
}

function paintRegion(ctx: Ctx, region: Region, color: string | null, alpha: number): void {
  ctx.save()
  regionPath(ctx, region)
  if (color) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = C.bg
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()
}

function drawMap(frame: Frame): void {
  const { ctx, on } = frame
  const appear = ease(on(0))
  const three = on(1)
  const four = on(2)
  for (const [index, region] of REGIONS.entries()) {
    paintRegion(ctx, region, "#3f3f46", appear * 0.9)
    const threeAt = span(three, index * 0.12, index * 0.12 + 0.1)
    if (four <= 0 && index < THREE.length && threeAt > 0) {
      paintRegion(ctx, region, PAINT[THREE[index]], threeAt * 0.85)
    }
    if (four <= 0 && index === STUCK && three > 0.65) {
      paintRegion(ctx, region, C.rose, 0.35 + 0.3 * Math.sin(frame.t * 9))
    }
    const fourAt = span(four, index * 0.065, index * 0.065 + 0.1)
    if (fourAt > 0) {
      paintRegion(ctx, region, PAINT[FOUR[index]], fourAt * 0.9)
    }
  }
  if (four <= 0 && three > 0.65) {
    text(ctx, "no colour left", MAP_X, 345, { color: C.rose, size: 12 })
  }
}

const TILE_COLUMNS = 22
const TILE_ROWS = 11

function drawChecks(frame: Frame): void {
  const { ctx, on } = frame
  const run = on(3)
  if (run <= 0) {
    return
  }
  const total = TILE_COLUMNS * TILE_ROWS
  const done = Math.floor(ease(run) * total)
  for (let index = 0; index < total; index += 1) {
    const x = 372 + (index % TILE_COLUMNS) * 11
    const y = 110 + Math.floor(index / TILE_COLUMNS) * 11
    box(ctx, x, y, 8, 8, { color: index < done ? C.green : C.faint, radius: 1.5, alpha: index < done ? 0.9 : 1 })
  }
  text(ctx, "configurations checked by computer", 492, 90, { color: C.dim, size: 11 })
  text(ctx, `${Math.round((done / total) * 100)}%`, 492, 262, { size: 26, font: "sans", weight: 600 })
}

const fourColours: Explainer = {
  label: "A map being coloured with three colours, which fail, then four, then a computer checking a list of configurations",
  scenes: [
    { caption: "A map. Countries that share a border must get different colours.", seconds: 3.5 },
    { caption: "Three colours run out: this country touches all three.", seconds: 4.5 },
    { caption: "A fourth colour fixes it. Is four enough for every map?", seconds: 4.5 },
    { caption: "Appel and Haken cut every map down to a finite list of cases. A computer checked each one.", seconds: 5.5 },
  ],
  draw(frame) {
    drawMap(frame)
    const swatches = ease(frame.on(0))
    for (const [index, color] of PAINT.entries()) {
      const used = index < 3 || frame.on(2) > 0
      box(frame.ctx, 372 + index * 30, 40, 22, 22, { color, alpha: swatches * (used ? 1 : 0.18), radius: 5 })
    }
    drawChecks(frame)
  },
}

/* ── Factoring ────────────────────────────────────────────────────────── */

const TRIALS = [2, 3, 5, 7, 11, 13]
const REMAINDERS = [1, 7, 4, 13, 1, 7, 4, 13, 1, 7, 4, 13]

function drawTrials(frame: Frame): void {
  const { ctx, on } = frame
  const run = on(1)
  const fade = 1 - ease(on(2))
  if (run <= 0 || fade <= 0) {
    return
  }
  text(ctx, "221 = ? × ?", 320, 150, { size: 30, font: "serif", alpha: fade })
  for (const [index, divisor] of TRIALS.entries()) {
    const at = span(run, index * 0.1, index * 0.1 + 0.08)
    const hit = divisor === 13
    const x = 170 + index * 60
    box(ctx, x - 22, 196, 44, 30, { color: hit ? C.green : C.rose, line: 1.5, alpha: at * fade, radius: 6 })
    text(ctx, `÷${divisor}`, x, 211, { alpha: at * fade, color: hit ? C.green : C.dim })
  }
  const grow = span(run, 0.62, 1)
  for (let index = 0; index < 8; index += 1) {
    const height = 4 * 1.7 ** index * ease(span(grow, index * 0.08, index * 0.08 + 0.3))
    box(ctx, 208 + index * 30, 330 - Math.min(height, 82), 18, Math.min(height, 82), { color: C.rose, alpha: 0.75 * fade, radius: 2 })
  }
  text(ctx, "work to factor, as the number gets longer →", 320, 344, { size: 10, color: C.dim, alpha: grow * fade })
}

function drawPeriod(frame: Frame): void {
  const { ctx, on } = frame
  const run = on(2)
  if (run <= 0) {
    return
  }
  const shrink = ease(on(3))
  const baseY = lerp(250, 200, shrink)
  text(ctx, "7ˣ mod 15", 320, lerp(70, 44, shrink), { size: 22, font: "serif", alpha: ease(span(run, 0, 0.2)) })
  for (const [index, value] of REMAINDERS.entries()) {
    const at = ease(span(run, 0.1 + index * 0.055, 0.2 + index * 0.055))
    const x = 122 + index * 36
    const height = value * 9 * at * lerp(1, 0.6, shrink)
    box(ctx, x - 11, baseY - height, 22, height, { color: index % 4 === 0 ? C.teal : "#3f3f46", radius: 3 })
    text(ctx, String(value), x, baseY + 14, { alpha: at, size: 11, color: C.dim })
  }
  const bracket = ease(span(run, 0.78, 1))
  seg(ctx, 122, baseY + 30, 266, baseY + 30, { color: C.teal, p: bracket })
  text(ctx, "repeats every 4", 194, baseY + 46, { color: C.teal, alpha: bracket, size: 12 })
}

const factoring: Explainer = {
  label: "Multiplying two primes, then trial division to undo it, then the repeating pattern Shor's algorithm uses",
  scenes: [
    { caption: "Multiplying two primes takes a moment.", seconds: 3.5 },
    { caption: "Undoing it means searching. Every extra digit multiplies the work.", seconds: 5.5 },
    { caption: "Shor's idea: take powers of a number and keep the remainders. They repeat.", seconds: 5.5 },
    { caption: "The length of the repeat gives the factors. A large quantum computer finds it fast.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const intro = on(0)
    const out = 1 - ease(on(1) * 4)
    text(ctx, "13 × 17", 320, 150, { size: 38, font: "serif", alpha: ease(span(intro, 0, 0.25)) * out })
    text(ctx, "= 221", 320, 204, { size: 38, font: "serif", color: C.teal, alpha: ease(span(intro, 0.4, 0.6)) * out })
    drawTrials(frame)
    drawPeriod(frame)
    const end = on(3)
    text(ctx, "gcd(7² − 1, 15) = 3", 210, 278, { size: 17, font: "serif", alpha: ease(span(end, 0.1, 0.3)) })
    text(ctx, "gcd(7² + 1, 15) = 5", 430, 278, { size: 17, font: "serif", alpha: ease(span(end, 0.3, 0.5)) })
    text(ctx, "15 = 3 × 5", 320, 322, { size: 26, font: "serif", color: C.teal, alpha: ease(span(end, 0.6, 0.85)) })
  },
}

/* ── Robbins ──────────────────────────────────────────────────────────── */

const LEVELS = [1, 3, 7, 14, 24, 38]
const PROOF_PATH = [0, 1, 3, 7, 13, 21]

function nodeAt(level: number, index: number): Point {
  const count = LEVELS[level]
  return [320 + (index - (count - 1) / 2) * (560 / Math.max(count, 6)), 96 + level * 46]
}

function parentOf(level: number, index: number): number {
  return Math.floor((index * LEVELS[level - 1]) / LEVELS[level])
}

function drawSearch(frame: Frame): void {
  const { ctx, on } = frame
  const grown = on(1) * 0.45 + on(2) * 0.55
  const found = ease(on(3))
  for (let level = 1; level < LEVELS.length; level += 1) {
    const reveal = span(grown, (level - 1) / 5, level / 5)
    for (let index = 0; index < LEVELS[level]; index += 1) {
      const at = ease(span(reveal, rand(level * 50 + index) * 0.5, 1))
      const [x, y] = nodeAt(level, index)
      const [px, py] = nodeAt(level - 1, parentOf(level, index))
      const onPath = PROOF_PATH[level] === index && PROOF_PATH[level - 1] === parentOf(level, index)
      seg(ctx, px, py, x, y, { color: C.mute, width: 1, p: at, alpha: lerp(0.9, 0.35, found) })
      if (onPath) {
        seg(ctx, px, py, x, y, { color: C.green, width: 2.5, p: span(found, (level - 1) / 5, level / 5), glow: 8 })
      }
      dot(ctx, x, y, 2.5, { color: onPath && found > level / 5 ? C.green : C.dim, alpha: at })
    }
  }
}

const robbins: Explainer = {
  label: "A search tree of rewritten equations growing for eight days until one branch reaches a proof",
  scenes: [
    { caption: "One short equation. Does it force every law of Boolean algebra?", seconds: 4 },
    { caption: "The EQP prover rewrites equations into new ones. Every step branches.", seconds: 4.5 },
    { caption: "It searched for about eight days on a single workstation.", seconds: 4.5 },
    { caption: "One branch closes: a proof. A second program checked it.", seconds: 4.5 },
  ],
  draw(frame) {
    const { ctx, on } = frame
    const settle = ease(on(1) * 3)
    text(ctx, "¬(¬(x ∨ y) ∨ ¬(x ∨ ¬y)) = x", 320, lerp(170, 44, settle), { size: lerp(26, 17, settle), font: "serif", alpha: ease(on(0) * 3) })
    dot(ctx, 320, 96, 3.5, { color: C.ink, alpha: settle })
    drawSearch(frame)
    const days = on(2)
    if (days > 0 && on(3) <= 0) {
      text(ctx, `day ${Math.max(1, Math.ceil(days * 8))} of 8`, 578, 44, { color: C.amber, size: 12 })
    }
    const done = on(3)
    if (done > 0.8) {
      const [x, y] = nodeAt(5, PROOF_PATH[5])
      check(ctx, x, y + 22, 8, { p: span(done, 0.8, 1) })
    }
  },
}

/* ── Kepler ───────────────────────────────────────────────────────────── */

const BALL = 21
const STACK_ROWS = 6

/** Where each ball ends: a triangular pile, each row resting in the gaps of the one below. */
const PILE: readonly Point[] = Array.from({ length: STACK_ROWS }, (_, row) =>
  Array.from({ length: STACK_ROWS - row }, (__, index): Point => [
    200 - (STACK_ROWS - row - 1) * BALL + index * BALL * 2,
    296 - row * BALL * Math.sqrt(3),
  ]),
).flat()

/** Where it starts: loose, with gaps. */
const LOOSE: readonly Point[] = PILE.map((_, index) => [62 + (index % 6) * 54 + rand(index) * 9, 84 + Math.floor(index / 6) * 58 + rand(index + 40) * 12])

const kepler: Explainer = {
  label: "Loose spheres settling into a grocer's pyramid, then the density rising to about 74 percent",
  scenes: [
    { caption: "How tightly can identical spheres be packed? Thrown in loose, they leave gaps.", seconds: 4 },
    { caption: "Kepler, 1611: stack them like a grocer stacks oranges. Nothing does better.", seconds: 4.5 },
    { caption: "That pile fills π/√18 of space, about 74%.", seconds: 4 },
    { caption: "Hales's 1998 proof leaned on long computations. Flyspeck checked every step by 2014.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const drop = ease(on(0) * 1.6)
    const stack = ease(on(1))
    for (const [index, [lx, ly]] of LOOSE.entries()) {
      const wobble = (1 - stack) * 3 * Math.sin(t * 2 + index)
      const x = lerp(lx, PILE[index][0], stack) + wobble
      const y = lerp(ly - 120 * (1 - drop), PILE[index][1], stack)
      dot(ctx, x, y, BALL - 1, { color: C.orange, alpha: 0.2 * drop })
      dot(ctx, x, y, BALL - 1, { color: C.orange, ring: 1.6, alpha: drop })
      dot(ctx, x - 6, y - 6, 3, { color: C.ink, alpha: 0.35 * drop })
    }
    const shown = lerp(64, 74.05, ease(on(2)))
    text(ctx, "space filled", 500, 96, { color: C.dim, size: 11, alpha: drop })
    text(ctx, `${shown.toFixed(on(2) >= 1 ? 2 : 0)}%`, 500, 132, { size: 38, font: "sans", weight: 600, alpha: drop, color: on(2) >= 1 ? C.teal : C.ink })
    meter(ctx, 420, 164, 160, shown / 100, on(2) >= 1 ? C.teal : C.orange, drop)
    text(ctx, on(2) > 0 ? "δ = π/√18" : on(1) > 0.6 ? "stacked" : "loose pile", 500, 192, { font: "serif", size: 14, color: C.dim, alpha: drop })
    const proof = on(3)
    if (proof > 0) {
      const year = Math.round(lerp(1998, 2014, ease(proof)))
      text(ctx, "Flyspeck: formal proof", 500, 244, { color: C.dim, size: 11 })
      meter(ctx, 420, 262, 160, ease(proof), C.green)
      text(ctx, String(year), 500, 290, { size: 20, font: "sans", weight: 600, color: proof >= 1 ? C.green : C.ink })
      if (proof > 0.85) {
        check(ctx, 556, 290, 7, { p: span(proof, 0.85, 1) })
      }
    }
  },
}

/* ── Isogenies / SIDH ─────────────────────────────────────────────────── */

const CURVES = 16
const WALK = [0, 3, 4, 7, 10, 11, 14]
const CHORDS: readonly Point[] = [[0, 3], [1, 6], [2, 9], [4, 7], [5, 12], [7, 10], [8, 13], [11, 14], [3, 15], [6, 11], [10, 15], [3, 4], [10, 11]]

function curveAt(index: number): Point {
  const angle = (index / CURVES) * TAU - Math.PI / 2
  return [320 + 215 * Math.cos(angle), 180 + 130 * Math.sin(angle)]
}

const isogeny: Explainer = {
  label: "A graph of elliptic curves with a secret walk between two of them, then the walk being recovered",
  scenes: [
    { caption: "Each dot is an elliptic curve. An isogeny is a step from one curve to another.", seconds: 4 },
    { caption: "The secret key is a walk through the graph. Only its two ends are public.", seconds: 4.5 },
    { caption: "SIDH also published extra points with each end, to make the exchange work.", seconds: 4.5 },
    { caption: "Castryck and Decru used those points to rebuild the walk. SIDH fell in 2022.", seconds: 5 },
  ],
  draw(frame) {
    const { ctx, on, t } = frame
    const graph = on(0)
    const secret = ease(on(1))
    const hints = ease(on(2))
    const broken = on(3)
    for (const [index, [a, b]] of CHORDS.entries()) {
      const [ax, ay] = curveAt(a)
      const [bx, by] = curveAt(b)
      seg(ctx, ax, ay, bx, by, { color: C.mute, width: 1, p: ease(span(graph, 0.2 + index * 0.04, 0.5 + index * 0.04)) })
    }
    for (let index = 0; index < CURVES; index += 1) {
      const [ax, ay] = curveAt(index)
      const [bx, by] = curveAt((index + 1) % CURVES)
      seg(ctx, ax, ay, bx, by, { color: C.mute, width: 1, p: ease(span(graph, 0.1, 0.5)) })
    }
    for (let step = 0; step < WALK.length - 1; step += 1) {
      const [ax, ay] = curveAt(WALK[step])
      const [bx, by] = curveAt(WALK[step + 1])
      seg(ctx, ax, ay, bx, by, { color: C.dim, width: 2, dash: [3, 6], alpha: secret * (1 - ease(broken)) * 0.8 })
      seg(ctx, ax, ay, bx, by, { color: C.rose, width: 3, glow: 10, p: ease(span(broken, step / 6, (step + 1) / 6)) })
    }
    for (let index = 0; index < CURVES; index += 1) {
      const [x, y] = curveAt(index)
      const end = index === WALK[0] || index === WALK.at(-1)
      dot(ctx, x, y, end && secret > 0 ? 7 : 4, { color: end && secret > 0 ? C.teal : C.dim, alpha: ease(span(graph, index * 0.03, index * 0.03 + 0.2)), glow: end ? 10 * secret : 0 })
      if (end && hints > 0) {
        for (let tick = 0; tick < 3; tick += 1) {
          const angle = t * 0.8 + (tick * TAU) / 3
          dot(ctx, x + 17 * Math.cos(angle), y + 17 * Math.sin(angle), 2.5, { color: C.amber, alpha: hints })
        }
      }
    }
    text(ctx, "E", curveAt(WALK[0])[0], curveAt(WALK[0])[1] - 22, { font: "serif", size: 17, alpha: secret, color: C.teal })
    text(ctx, "E′", curveAt(14)[0] - 24, curveAt(14)[1], { font: "serif", size: 17, alpha: secret, color: C.teal })
    text(ctx, broken > 0 ? "walk recovered" : "secret walk: ?", 320, 180, { size: 14, alpha: secret, color: broken > 0.95 ? C.rose : C.dim })
  },
}

export { fourColours, factoring, isogeny, kepler, robbins }
