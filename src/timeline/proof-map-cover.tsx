"use client"

import { useCallback, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"

function ProofMapCover({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  const attachVideo = useCallback((player: HTMLVideoElement | null) => {
    video.current = player
    setPlaying(Boolean(player && !player.paused))
  }, [])

  function togglePlayback() {
    const player = video.current
    if (!player) return
    if (player.paused) {
      void player.play().catch(() => setPlaying(false))
    } else {
      player.pause()
    }
  }

  return (
    <>
      <video ref={attachVideo} aria-hidden="true" muted autoPlay loop playsInline preload="none"
        className="pointer-events-none absolute inset-0 size-full object-cover motion-reduce:hidden"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={src} type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
      </video>
      <button type="button" onClick={togglePlayback} aria-label={playing ? "Pause proof map animation" : "Play proof map animation"}
        className="absolute bottom-3 right-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black motion-reduce:hidden">
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
    </>
  )
}

export { ProofMapCover }
