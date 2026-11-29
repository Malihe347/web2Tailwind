import { Link } from "react-router-dom"
import { CalendarDays, ChevronDown } from "lucide-react"

import { siteImages } from "@/data/services"

export function Hero() {
  const scrollToServices = () => {
    const target = document.getElementById("services")
    if (!target) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  }

  return (
    <section
      id="home"
      className="relative isolate w-full overflow-hidden bg-charcoal h-[min(64.8vw,940px)] min-h-[520px]"
    >
      <img
        src={siteImages.hero}
        alt="فضای داخلی لوکس سالن زیبایی بلا با نور گرم و آینه‌های بلند"
        className="editorial-image absolute inset-0 h-full w-full object-cover object-center"
        fetchPriority="high"
      />

      {/* Warm scrim so the white type keeps the reference's soft contrast. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(52,44,39,0.70) 0%, rgba(52,44,39,0.48) 38%, rgba(52,44,39,0.14) 70%, rgba(52,44,39,0) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-32"
        style={{ backgroundImage: "linear-gradient(to bottom, rgba(52,44,39,0.35), transparent)" }}
      />

      <div
        dir="ltr"
        className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col items-start justify-center px-6 sm:px-10 lg:px-[100px]"
      >
        <div dir="rtl" className="w-fit max-w-[600px] text-right text-ivory">
          <h1 className="animate-in fade-in slide-in-from-bottom-2 text-[2.1rem] leading-[1.45] tracking-[-0.01em] duration-700 sm:text-[2.9rem] lg:text-[4.7vw] lg:leading-[1.4]">
            زیبایی شما، امضای خاص شماست
          </h1>

          <p className="animate-in fade-in slide-in-from-bottom-3 mt-4 max-w-[430px] text-[13px] leading-7 text-ivory/85 duration-700 sm:text-[15px] sm:leading-8 lg:mt-5">
            تجربه‌ای متفاوت از زیبایی، آرامش و مراقبت حرفه‌ای را در سالن زیبایی بلا تجربه کنید.
          </p>

          <div className="animate-in fade-in slide-in-from-bottom-4 mt-7 flex flex-wrap items-center gap-3 duration-700 lg:mt-9">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2.5 rounded-[10px] border border-ivory/45 bg-ivory/15 px-6 py-3.5 text-[12.5px] text-ivory backdrop-blur-sm transition-all duration-300 hover:bg-ivory/25 lg:px-7 lg:py-4 lg:text-[13px]"
            >
              <CalendarDays className="size-[15px]" aria-hidden />
              رزرو نوبت
            </Link>

            <button
              type="button"
              onClick={scrollToServices}
              className="inline-flex items-center gap-2 rounded-[10px] border border-ivory/30 px-6 py-3.5 text-[12.5px] text-ivory/90 transition-all duration-300 hover:border-ivory/55 hover:text-ivory lg:px-7 lg:py-4 lg:text-[13px]"
            >
              مشاهده خدمات
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={scrollToServices}
        aria-label="برای مشاهده بیشتر اسکرول کنید"
        className="absolute bottom-7 left-6 z-10 flex flex-col items-center gap-2.5 text-ivory/75 transition hover:text-ivory sm:left-10 lg:bottom-9 lg:left-[100px]"
      >
        <span className="max-w-[150px] text-center text-[10px] leading-5 tracking-[0.12em] lg:max-w-[170px] lg:text-[10.5px]">
          برای مشاهده بیشتر اسکرول کنید
        </span>
        <span aria-hidden className="scroll-line relative block h-11 w-px overflow-hidden bg-ivory/30" />
        <ChevronDown className="size-3.5" aria-hidden />
      </button>
    </section>
  )
}
