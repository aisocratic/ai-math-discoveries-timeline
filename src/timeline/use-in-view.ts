"use client"

import { useEffect, useRef, useState } from "react"

import { noop } from "./dom"

const VISIBLE_SHARE = 0.35

/**
 * True once the element has scrolled into view, and it stays true: the figures
 * play their entrance once, they do not replay every time they are passed.
 */
function useInView<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || seen) {
      return noop
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true)
        }
      },
      { threshold: VISIBLE_SHARE },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
    }
  }, [seen])

  return [ref, seen]
}

export { useInView }
