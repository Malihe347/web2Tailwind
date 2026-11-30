import { useEffect, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"

import { toPersianDigits } from "@/lib/persian"

/**
 * Frames extracted from the salon film (864×480, 24 fps, 8s) — the film is
 * never played back: each frame is drawn to a canvas according to the scroll
 * position, so scroll is the only thing that can advance it.
 */
const FRAME_COUNT = 192
const LAST_FRAME = FRAME_COUNT - 1
const PRELOAD_CONCURRENCY = 6
const frameSrc = (index: number) => `/cinematic/f_${String(index).padStart(3, "0")}.jpg`

/**
 * Scroll-scrubbed cinematic film. The section is a tall track holding a sticky
 * full-height stage; the scroll distance through the track maps 1:1 onto the
 * film, first frame at the top and last frame at the bottom, in both
 * directions. Frame draws happen in `requestAnimationFrame` with a light
 * ease toward the scroll target, and only when the visible frame actually
 * changes, which keeps the scrub fluid without touching layout.
 */
export function CinematicScroll() {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLSpanElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const hintRef = useRef<HTMLSpanElement>(null)
  const framesRef = useRef<Array<HTMLImageElement | null>>(Array.from({ length: FRAME_COUNT }, () => null))
  const repaintRef = useRef<(force?: boolean) => void>(() => {})
  const [ready, setReady] = useState(false)

  // Scroll → frame index → canvas. This effect owns the whole render loop.
  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d", { alpha: false })
    if (!track || !stage || !canvas || !context) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let width = 0
    let height = 0
    let current = 0
    let target = 0
    let painted = -1
    let lastPercent = -1
    let rafId = 0
    let running = false

    const nearestFrame = (index: number) => {
      const frames = framesRef.current
      const exact = frames[index]
      if (exact) return exact
      // Frames arrive in order; while loading, show the closest frame already in
      // memory instead of flashing an empty stage.
      for (let step = 1; step < FRAME_COUNT; step += 1) {
        const before = frames[index - step]
        if (before) return before
        const after = frames[index + step]
        if (after) return after
      }
      return null
    }

    const paint = (index: number, force = false) => {
      if (!force && index === painted) return
      const image = nearestFrame(index)
      if (!image) return
      painted = index
      // `contain`: the full frame stays visible, never cropped by the stage shape.
      const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
      const drawWidth = image.naturalWidth * scale
      const drawHeight = image.naturalHeight * scale
      context.fillStyle = "#221d1a"
      context.fillRect(0, 0, width, height)
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight)
    }

    const decorate = (value: number) => {
      const progress = value / LAST_FRAME
      if (frameRef.current) {
        frameRef.current.style.transform = `scale(${(0.955 + progress * 0.045).toFixed(4)})`
      }
      if (copyRef.current) {
        const enter = Math.min(1, progress / 0.08)
        copyRef.current.style.opacity = enter.toFixed(3)
        copyRef.current.style.transform = `translate3d(0, ${((1 - enter) * 18).toFixed(2)}px, 0)`
      }
      if (railRef.current) {
        railRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = Math.max(0, 1 - progress / 0.05).toFixed(3)
      }
      if (counterRef.current) {
        const percent = Math.round(progress * 100)
        if (percent !== lastPercent) {
          lastPercent = percent
          counterRef.current.textContent = `${toPersianDigits(String(percent).padStart(2, "0"))}٪`
        }
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = "high"
      painted = -1
      paint(Math.round(current), true)
    }

    const readScroll = () => {
      const rect = track.getBoundingClientRect()
      const distance = Math.max(1, track.offsetHeight - stage.offsetHeight)
      const progress = Math.min(1, Math.max(0, -rect.top / distance))
      target = progress * LAST_FRAME
    }

    const tick = () => {
      const delta = target - current
      if (reduceMotion || Math.abs(delta) <= 0.02) current = target
      else current += delta * 0.22
      paint(Math.round(current))
      decorate(current)
      if (current !== target) rafId = requestAnimationFrame(tick)
      else running = false
    }

    const onScroll = () => {
      readScroll()
      if (!running) {
        running = true
        rafId = requestAnimationFrame(tick)
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    readScroll()
    current = target
    paint(Math.round(current), true)
    decorate(current)
    repaintRef.current = (force = true) => paint(Math.round(current), force)

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(rafId)
      repaintRef.current = () => {}
    }
  }, [])

  // Frames load progressively once the section is one screen away.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let cancelled = false
    let started = false
    let cursor = 0

    const start = () => {
      if (started) return
      started = true
      const loadNext = () => {
        if (cancelled || cursor >= FRAME_COUNT) return
        const index = cursor
        cursor += 1

        const cached = framesRef.current[index]
        if (cached) {
          if (index === 0) setReady(true)
          loadNext()
          return
        }

        const image = new Image()
        image.decoding = "async"
        image.onload = () => {
          if (cancelled) return
          framesRef.current[index] = image
          if (index === 0) setReady(true)
          repaintRef.current()
          loadNext()
        }
        image.onerror = () => {
          if (!cancelled) loadNext()
        }
        image.src = frameSrc(index)
      }

      for (let worker = 0; worker < PRELOAD_CONCURRENCY; worker += 1) loadNext()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          start()
          observer.disconnect()
        }
      },
      { rootMargin: "150% 0px" }
    )
    observer.observe(track)

    return () => {
      cancelled = true
      observer.disconnect()
    }
  }, [])

  return (
    <section id="cinematic" aria-label="تجربه‌ی سینمایی سالن بلا" className="relative bg-cream">
      <div ref={trackRef} className="relative h-[300vh] lg:h-[360vh]">
        <div
          ref={stageRef}
          className="sticky top-0 flex h-screen w-full justify-center overflow-hidden bg-[#221d1a]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(120% 90% at 50% 45%, rgba(133,104,82,0.34), rgba(34,29,26,0) 68%)",
            }}
          />

          <div className="relative flex h-full w-full flex-col justify-center px-4 pb-7 pt-[86px] sm:px-8 lg:px-[52px] lg:pb-9 lg:pt-[132px]">
            <div className="mx-auto w-full max-w-[1440px]">
              <div
                ref={frameRef}
                style={{ maxWidth: "calc((100vh - 15rem) * 1.7778)" }}
                className="relative mx-auto aspect-[16/9] w-full origin-center overflow-hidden rounded-[14px] shadow-[0_50px_120px_-60px_rgba(0,0,0,0.95)] ring-1 ring-ivory/12 will-change-transform lg:rounded-[26px]"
              >
                <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

                {/* Warm scrim so the type keeps its contrast over any frame. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to top, rgba(24,19,16,0.84) 0%, rgba(24,19,16,0.42) 32%, rgba(24,19,16,0) 62%)",
                  }}
                />

                <div
                  ref={copyRef}
                  className="absolute inset-x-0 bottom-0 z-10 p-5 text-ivory will-change-transform sm:p-8 lg:p-11"
                  style={{ opacity: 0 }}
                >
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="h-px w-7 bg-gold/85 lg:w-10" />
                    <span className="text-[10.5px] text-gold lg:text-[11.5px]">تجربه‌ی سینمایی</span>
                  </div>
                  <h2 className="mt-2.5 text-[1.3rem] leading-[1.55] sm:text-[1.8rem] lg:mt-3.5 lg:text-[2.5rem] lg:leading-[1.4]">
                    هر لحظه در بلا، یک قاب ماندگار
                  </h2>
                  <p className="mt-1.5 max-w-[430px] text-[11.5px] leading-6 text-ivory/80 sm:text-[13px] sm:leading-7 lg:mt-2.5 lg:text-[13.5px]">
                    با اسکرول، قدم‌به‌قدم در فضای سالن حرکت کنید و نور، بافت و جزئیات را همان‌گونه که هست
                    ببینید.
                  </p>
                </div>

                {!ready && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <span className="text-[11px] text-ivory/70">در حال آماده‌سازی تجربه…</span>
                  </div>
                )}
              </div>

              <div className="mx-auto mt-4 flex w-full max-w-[1440px] items-center gap-4 lg:mt-5">
                <span
                  ref={hintRef}
                  className="flex shrink-0 items-center gap-1.5 text-[10.5px] text-ivory/65 lg:text-[11px]"
                >
                  برای حرکت، اسکرول کنید
                  <ChevronDown className="size-3.5" aria-hidden />
                </span>

                <span aria-hidden className="relative h-px flex-1 overflow-hidden bg-ivory/20">
                  <span
                    ref={railRef}
                    className="absolute inset-0 origin-right bg-gold"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>

                <span
                  ref={counterRef}
                  className="shrink-0 text-[10.5px] tabular-nums text-ivory/60 lg:text-[11px]"
                >
                  ۰۰٪
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
