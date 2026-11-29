import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { CalendarDays } from "lucide-react"

import { siteImages } from "@/data/services"

export function Hero() {
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY, 900)
        if (imageRef.current) {
          imageRef.current.style.transform = `translate3d(0, ${offset * 0.16}px, 0) scale(1.08)`
        }
      })
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const scrollToServices = () => {
    const target = document.getElementById("services")
    if (!target) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  }

  return (
    <section id="home" className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-charcoal">
      <div ref={imageRef} className="absolute inset-0 will-change-transform" style={{ transform: "scale(1.08)" }}>
        <img
          src={siteImages.hero}
          alt="فضای داخلی لوکس سالن زیبایی بلا با نور گرم و معماری منحنی"
          className="editorial-image h-full w-full object-cover"
          fetchPriority="high"
        />
      </div>

      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(57,49,44,0.82) 0%, rgba(57,49,44,0.55) 34%, rgba(57,49,44,0.22) 62%, rgba(57,49,44,0.08) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40"
        style={{ backgroundImage: "linear-gradient(to top, rgba(57,49,44,0.55), transparent)" }}
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-28 pt-32 sm:px-8 lg:px-10">
        <div className="ms-auto max-w-xl text-ivory lg:max-w-2xl">
          <p dir="ltr" className="animate-in fade-in slide-in-from-bottom-2 text-[10px] tracking-[0.5em] text-champagne duration-700">
            BELLA BEAUTY SALON
          </p>

          <h1 className="animate-in fade-in slide-in-from-bottom-3 mt-6 font-display text-[2.15rem] leading-[1.35] duration-700 sm:text-5xl sm:leading-[1.3] lg:text-[3.6rem] lg:leading-[1.24]">
            زیبایی شما،
            <br />
            امضای خاص شماست
          </h1>

          <p className="animate-in fade-in slide-in-from-bottom-4 mt-6 max-w-lg text-[14px] leading-8 text-ivory/80 duration-700 sm:text-[15px]">
            تجربه‌ای متفاوت از زیبایی، آرامش و مراقبت حرفه‌ای را در سالن زیبایی بلا تجربه کنید.
          </p>

          <div className="animate-in fade-in slide-in-from-bottom-5 mt-9 flex flex-wrap items-center gap-3 duration-700 sm:gap-4">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-4 text-[13px] text-ivory transition-all duration-300 hover:bg-taupe hover:shadow-[0_20px_40px_-20px_rgba(169,140,119,0.95)]"
            >
              <CalendarDays className="size-4" aria-hidden />
              رزرو نوبت
            </Link>
            <button
              type="button"
              onClick={scrollToServices}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/40 px-7 py-4 text-[13px] text-ivory transition-all duration-300 hover:border-ivory/80 hover:bg-ivory/10"
            >
              مشاهده خدمات
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={scrollToServices}
        aria-label="رفتن به بخش خدمات"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-[10px] tracking-[0.3em] text-ivory/70 transition hover:text-ivory"
      >
        <span>اسکرول کنید</span>
        <span aria-hidden className="scroll-line relative block h-10 w-px overflow-hidden bg-ivory/25" />
      </button>
    </section>
  )
}
