/**
 * Drawing kit for the discovery explainers.
 *
 * Every explainer is a short film drawn on one canvas in a fixed 640×360
 * space. It is cut into captioned scenes; `Frame.on(k)` gives how far scene `k`
 * has played (0 before it, 1 after it), so a later scene can keep what an
 * earlier one built. The stage is always dark, like a video player, so the
 * colours here are fixed and do not follow the site theme.
 */

const W = 640
const H = 360

const C = {
  bg: "#09090b",
  ink: "#f4f4f5",
  dim: "#a1a1aa",
  mute: "#52525b",
  faint: "#27272a",
  teal: "#5eead4",
  green: "#34d399",
  blue: "#38bdf8",
  amber: "#fbbf24",
  orange: "#fb923c",
  rose: "#fb7185",
  violet: "#a78bfa",
} as const

type Ctx = CanvasRenderingContext2D

interface Frame {
  ctx: Ctx
  /** Index of the scene being played. */
  scene: number
  /** Progress through that scene, 0 to 1. */
  p: number
  /** Seconds since the film started; for motion that never settles. */
  t: number
  /** Progress of scene `k`: 0 before it starts, 1 once it is over. */
  on: (k: number) => number
}

interface Scene {
  caption: string
  seconds: number
}

interface Explainer {
  /** What the film shows, for screen readers. */
  label: string
  scenes: readonly Scene[]
  draw: (frame: Frame) => void
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Progress `p` remapped so it runs 0 to 1 between `from` and `to`. */
function span(p: number, from: number, to: number): number {
  return clamp((p - from) / (to - from))
}

/** Slow in, slow out. Clamped, so callers can pass a sped-up progress such as `p * 3`. */
function ease(value: number): number {
  const p = clamp(value)
  return p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
}

function lerp(from: number, to: number, p: number): number {
  return from + (to - from) * p
}

/** A fixed pseudo-random number in [0, 1) for an index: the same on every visit. */
function rand(index: number): number {
  const value = Math.sin(index * 127.1 + 311.7) * 43_758.5453
  return value - Math.floor(value)
}

const FONTS = {
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  serif: "Georgia, 'Times New Roman', serif",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
}

interface TextStyle {
  size?: number
  color?: string
  alpha?: number
  align?: CanvasTextAlign
  font?: keyof typeof FONTS
  weight?: number
}

function text(ctx: Ctx, value: string, x: number, y: number, style: TextStyle = {}): void {
  const alpha = style.alpha ?? 1
  if (alpha <= 0) {
    return
  }
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = style.color ?? C.ink
  ctx.textAlign = style.align ?? "center"
  ctx.textBaseline = "middle"
  ctx.font = `${style.weight ?? 400} ${style.size ?? 13}px ${FONTS[style.font ?? "mono"]}`
  ctx.fillText(value, x, y)
  ctx.restore()
}

interface StrokeStyle {
  color?: string
  width?: number
  alpha?: number
  /** Share of the line drawn, from its start. */
  p?: number
  dash?: number[]
  glow?: number
}

function stroke(ctx: Ctx, style: StrokeStyle): void {
  ctx.globalAlpha = style.alpha ?? 1
  ctx.strokeStyle = style.color ?? C.ink
  ctx.lineWidth = style.width ?? 1.5
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.setLineDash(style.dash ?? [])
  if (style.glow) {
    ctx.shadowColor = style.color ?? C.ink
    ctx.shadowBlur = style.glow
  }
  ctx.stroke()
}

function seg(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, style: StrokeStyle = {}): void {
  const p = style.p ?? 1
  if (p <= 0 || (style.alpha ?? 1) <= 0) {
    return
  }
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(lerp(x1, x2, p), lerp(y1, y2, p))
  stroke(ctx, style)
  ctx.restore()
}

type Point = readonly [number, number]

/** A polyline drawn up to share `p` of its points (interpolating the last leg). */
function path(ctx: Ctx, points: readonly Point[], style: StrokeStyle & { fill?: string; close?: boolean } = {}): void {
  const p = style.p ?? 1
  if (p <= 0 || points.length < 2 || (style.alpha ?? 1) <= 0) {
    return
  }
  const reach = p * (points.length - 1)
  const whole = Math.floor(reach)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let index = 1; index <= whole; index += 1) {
    ctx.lineTo(points[index][0], points[index][1])
  }
  if (whole < points.length - 1) {
    const [ax, ay] = points[whole]
    const [bx, by] = points[whole + 1]
    ctx.lineTo(lerp(ax, bx, reach - whole), lerp(ay, by, reach - whole))
  }
  if (style.close) {
    ctx.closePath()
  }
  if (style.fill) {
    ctx.globalAlpha = style.alpha ?? 1
    ctx.fillStyle = style.fill
    ctx.fill()
  } else {
    stroke(ctx, style)
  }
  ctx.restore()
}

interface DotStyle {
  color?: string
  alpha?: number
  glow?: number
  /** Draw the outline only, this wide. */
  ring?: number
}

function dot(ctx: Ctx, x: number, y: number, radius: number, style: DotStyle = {}): void {
  const alpha = style.alpha ?? 1
  if (alpha <= 0 || radius <= 0) {
    return
  }
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  if (style.glow) {
    ctx.shadowColor = style.color ?? C.ink
    ctx.shadowBlur = style.glow
  }
  if (style.ring) {
    ctx.strokeStyle = style.color ?? C.ink
    ctx.lineWidth = style.ring
    ctx.stroke()
  } else {
    ctx.fillStyle = style.color ?? C.ink
    ctx.fill()
  }
  ctx.restore()
}

interface BoxStyle {
  color?: string
  alpha?: number
  radius?: number
  /** Outline width; filled when omitted. */
  line?: number
  glow?: number
}

function box(ctx: Ctx, x: number, y: number, width: number, height: number, style: BoxStyle = {}): void {
  const alpha = style.alpha ?? 1
  if (alpha <= 0 || width <= 0 || height <= 0) {
    return
  }
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, style.radius ?? 3)
  if (style.glow) {
    ctx.shadowColor = style.color ?? C.ink
    ctx.shadowBlur = style.glow
  }
  if (style.line) {
    ctx.strokeStyle = style.color ?? C.ink
    ctx.lineWidth = style.line
    ctx.stroke()
  } else {
    ctx.fillStyle = style.color ?? C.ink
    ctx.fill()
  }
  ctx.restore()
}

/** A line with an arrowhead at its far end. */
function arrow(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, style: StrokeStyle = {}): void {
  const p = style.p ?? 1
  if (p <= 0) {
    return
  }
  const ex = lerp(x1, x2, p)
  const ey = lerp(y1, y2, p)
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = 4 + (style.width ?? 1.5) * 2
  seg(ctx, x1, y1, ex, ey, { ...style, p: 1 })
  seg(ctx, ex, ey, ex - head * Math.cos(angle - 0.45), ey - head * Math.sin(angle - 0.45), { ...style, p: 1 })
  seg(ctx, ex, ey, ex - head * Math.cos(angle + 0.45), ey - head * Math.sin(angle + 0.45), { ...style, p: 1 })
}

/** A tick mark, drawn stroke by stroke. */
function check(ctx: Ctx, x: number, y: number, size: number, style: StrokeStyle = {}): void {
  path(ctx, [[x - size, y], [x - size * 0.3, y + size * 0.7], [x + size, y - size * 0.7]], { width: 2.5, color: C.green, ...style })
}

/** A horizontal meter: a track with a filled share and a label on each side. */
function meter(ctx: Ctx, x: number, y: number, width: number, share: number, color: string, alpha = 1): void {
  box(ctx, x, y, width, 8, { color: C.faint, radius: 4, alpha })
  box(ctx, x, y, Math.max(8, width * clamp(share)), 8, { color, radius: 4, alpha })
}

/** Axes for a small plot whose origin is at the bottom left. */
function axes(ctx: Ctx, x: number, y: number, width: number, height: number, alpha = 1): void {
  path(ctx, [[x, y - height], [x, y], [x + width, y]], { color: C.mute, width: 1.2, alpha })
}

export { arrow, axes, box, C, check, clamp, dot, ease, H, lerp, meter, path, rand, seg, span, text, W }
export type { Ctx, Explainer, Frame, Point, Scene }
