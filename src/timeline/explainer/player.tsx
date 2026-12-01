"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"

import type { FilmName } from "../discoveries"
import { noop, prefersReducedMotion } from "../dom"
import { EXPLAINERS } from "./index"
import { C, clamp, H, W } from "./kit"
import type { Explainer } from "./kit"

/** Backing pixels per stage unit: sharp on dense screens without a resize listener. */
const SCALE = 2
/** Longest step the clock takes in one frame, so a background tab does not skip a scene. */
const MAX_STEP_S = 0.1
const VISIBLE_SHARE = 0.55

interface Timing {
  starts: number[]
  total: number
}

function timingOf(film: Explainer): Timing {
  const starts: number[] = []
  let total = 0
  for (const scene of film.scenes) {
    starts.push(total)
    total += scene.seconds
  }
  return { starts, total }
}

function sceneAt(timing: Timing, time: number): number {
  const next = timing.starts.findIndex((start) => start > time)
  return next === -1 ? timing.starts.length - 1 : Math.max(0, next - 1)
}

/** Draws the film at `time` and moves the progress bar to match. */
function paint(canvas: HTMLCanvasElement, bar: HTMLElement | null, film: Explainer, timing: Timing, time: number): number {
  const scene = sceneAt(timing, time)
  const p = clamp((time - timing.starts[scene]) / film.scenes[scene].seconds)
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    ctx.globalAlpha = 1
    ctx.fillStyle = C.bg
    ctx.fillRect(0, 0, W, H)
    film.draw({ ctx, scene, p, t: time, on: (k) => (k < scene ? 1 : k === scene ? p : 0) })
  }
  for (const [index, fill] of [...(bar?.querySelectorAll<HTMLElement>("[data-fill]") ?? [])].entries()) {
    fill.style.width = `${clamp((time - timing.starts[index]) / film.scenes[index].seconds) * 100}%`
  }
  return scene
}

/** True while the element is mostly on screen. */
function useOnScreen(ref: React.RefObject<Element | null>): boolean {
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) {
      return noop
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setOnScreen(entries.some((entry) => entry.isIntersecting))
      },
      { threshold: VISIBLE_SHARE },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
    }
  }, [ref])
  return onScreen
}

type Mode = "idle" | "playing" | "paused" | "ended"

/**
 * The film's clock. It starts by itself the first time the stage is on screen,
 * stops while it is off screen, and holds the last frame when it ends. Readers
 * who ask for reduced motion get the finished picture and a play button.
 */
function useFilm(film: Explainer, canvasRef: React.RefObject<HTMLCanvasElement | null>, barRef: React.RefObject<HTMLElement | null>, onScreen: boolean) {
  const timing = useMemo(() => timingOf(film), [film])
  const clock = useRef(0)
  const [mode, setMode] = useState<Mode>("idle")
  const [scene, setScene] = useState(0)

  const show = useCallback((time: number) => {
    clock.current = time
    if (canvasRef.current) {
      setScene(paint(canvasRef.current, barRef.current, film, timing, time))
    }
  }, [barRef, canvasRef, film, timing])

  // First frame; the finished picture for reduced motion.
  useEffect(() => {
    if (prefersReducedMotion()) {
      show(timing.total)
      setMode("ended")
    } else {
      show(0)
    }
  }, [show, timing.total])

  // Autoplay once, the first time the stage is seen.
  useEffect(() => {
    if (onScreen) {
      setMode((current) => (current === "idle" ? "playing" : current))
    }
  }, [onScreen])

  useEffect(() => {
    if (mode !== "playing" || !onScreen) {
      return noop
    }
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const time = Math.min(timing.total, clock.current + Math.min(MAX_STEP_S, (now - last) / 1000))
      last = now
      show(time)
      if (time >= timing.total) {
        setMode("ended")
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [mode, onScreen, show, timing.total])

  const toggle = useCallback(() => {
    if (mode === "ended") {
      show(0)
    }
    setMode(mode === "playing" ? "paused" : "playing")
  }, [mode, show])

  const seek = useCallback((index: number) => {
    show(timing.starts[index])
    setMode("playing")
  }, [show, timing.starts])

  return { mode, scene, toggle, seek }
}

function ToggleIcon({ mode }: { mode: Mode }) {
  if (mode === "playing") {
    return <Pause className="size-4" aria-hidden />
  }
  return mode === "ended" ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />
}

const TOGGLE_LABEL: Record<Mode, string> = { idle: "Play", playing: "Pause", paused: "Play", ended: "Replay" }

function SceneButton({ index, active, onSeek }: { index: number; active: boolean; onSeek: (index: number) => void }) {
  const jump = useCallback(() => {
    onSeek(index)
  }, [index, onSeek])
  return (
    <button type="button" onClick={jump} aria-label={`Play scene ${index + 1}`} aria-current={active} className="group/seg flex h-6 flex-1 items-center">
      <span className="block h-1 w-full overflow-hidden rounded-full bg-zinc-700 transition-[height] group-hover/seg:h-1.5">
        <span data-fill className="block h-full w-0 rounded-full bg-teal-300" />
      </span>
    </button>
  )
}

/** One discovery film: a dark stage, the caption for the scene on screen, and scene-by-scene controls. */
function ExplainerPlayer({ name }: { name: FilmName }) {
  const film = EXPLAINERS[name]
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(stageRef)
  const { mode, scene, toggle, seek } = useFilm(film, canvasRef, barRef, onScreen)

  return (
    <div ref={stageRef} className="overflow-hidden rounded-xl bg-zinc-950 text-white ring-1 ring-white/10">
      <canvas ref={canvasRef} width={W * SCALE} height={H * SCALE} role="img" aria-label={film.label} className="block aspect-video h-auto w-full" />
      <p key={scene} className="flex min-h-[4.25rem] items-start gap-3 px-4 pt-3 text-[15px] leading-snug text-zinc-100 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 sm:min-h-[3.25rem]">
        <span className="mt-0.5 shrink-0 font-code text-micro tabular-nums text-zinc-500">{scene + 1}/{film.scenes.length}</span>
        {film.scenes[scene].caption}
      </p>
      <div className="flex items-center gap-2 px-3 pb-2">
        <button type="button" onClick={toggle} aria-label={TOGGLE_LABEL[mode]} className="grid size-8 shrink-0 place-items-center rounded-full text-zinc-200 hover:bg-white/10 focus-visible:outline-teal-300">
          <ToggleIcon mode={mode} />
        </button>
        <div ref={barRef} className="flex flex-1 gap-1">
          {film.scenes.map((item, index) => (
            <SceneButton key={item.caption} index={index} active={index === scene} onSeek={seek} />
          ))}
        </div>
      </div>
    </div>
  )
}

export { ExplainerPlayer }
