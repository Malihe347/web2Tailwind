import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { CalendarDays, Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { id: "home", label: "خانه" },
  { id: "services", label: "خدمات" },
  { id: "about", label: "درباره ما" },
  { id: "gallery", label: "گالری" },
  { id: "contact", label: "تماس با ما" },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  const goToSection = (id: string) => {
    setMenuOpen(false)
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } })
      return
    }
    const target = document.getElementById(id)
    if (!target) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  }

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-line/70 bg-cream/85 text-charcoal shadow-[0_18px_40px_-38px_rgba(73,55,45,0.9)] backdrop-blur-xl"
            : "bg-transparent text-ivory"
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:h-24 lg:px-10">
          <Link
            to="/"
            aria-label="سالن زیبایی بلا — صفحه اصلی"
            className="flex shrink-0 flex-col leading-none"
          >
            <span dir="ltr" className="font-display text-[1.28rem] font-semibold tracking-[0.38em] lg:text-[1.4rem]">
              BELLA
            </span>
            <span dir="ltr" className="mt-1.5 text-[8px] tracking-[0.36em] opacity-75 lg:text-[9px]">
              BEAUTY SALON
            </span>
          </Link>

          <nav aria-label="منوی اصلی" className="hidden items-center gap-8 lg:flex xl:gap-10">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                className="group relative py-2 text-[13px] transition-opacity hover:opacity-100"
              >
                {item.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px w-0 bg-current transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/booking"
              className="hidden items-center gap-2 rounded-full bg-gold px-6 py-3 text-[13px] text-ivory transition-all duration-300 hover:bg-taupe hover:shadow-[0_16px_30px_-18px_rgba(169,140,119,0.9)] sm:inline-flex"
            >
              <CalendarDays className="size-4" aria-hidden />
              رزرو نوبت
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full border transition lg:hidden",
                scrolled ? "border-line text-charcoal" : "border-ivory/35 text-ivory"
              )}
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="بستن منو"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-charcoal/45 backdrop-blur-sm"
          />
          <div className="animate-in slide-in-from-right-4 fade-in absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-cream px-6 py-6 text-charcoal duration-300">
            <div className="flex items-center justify-between">
              <span className="flex flex-col leading-none">
                <span dir="ltr" className="font-display text-lg font-semibold tracking-[0.34em]">
                  BELLA
                </span>
                <span dir="ltr" className="mt-1 text-[8px] tracking-[0.34em] text-brown/60">
                  BEAUTY SALON
                </span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="بستن منو"
                className="inline-flex size-10 items-center justify-center rounded-full border border-line text-brown"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <nav aria-label="منوی موبایل" className="mt-10 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className="rounded-2xl px-3 py-3.5 text-right font-display text-xl text-brown transition hover:bg-beige/60"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <Link
              to="/booking"
              onClick={() => setMenuOpen(false)}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 text-sm text-ivory"
            >
              <CalendarDays className="size-4" aria-hidden />
              رزرو نوبت
            </Link>

            <div className="mt-auto space-y-1 pt-8 text-xs leading-6 text-brown/60">
              <p dir="ltr" className="text-right">۰۲۱ ۲۲۱۱ ۲۳۴۵</p>
              <p>شنبه تا پنجشنبه، ۱۰ تا ۲۰</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
