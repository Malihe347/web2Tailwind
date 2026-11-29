import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { CalendarDays, Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { id: "home", label: "خانه" },
  { id: "services", label: "خدمات" },
  { id: "gallery", label: "گالری" },
  { id: "benefits", label: "مزایا" },
  { id: "contact", label: "تماس با ما" },
]

function Wordmark({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <span className="flex flex-col leading-none">
      <span
        dir="ltr"
        className={cn(
          "font-latin text-[1.6rem] tracking-[0.22em] lg:text-[1.85rem]",
          tone === "light" ? "text-ivory" : "text-charcoal"
        )}
      >
        BELLA
      </span>
      <span
        dir="ltr"
        className={cn(
          "mt-1.5 text-[8px] tracking-[0.42em] lg:text-[9px]",
          tone === "light" ? "text-ivory/75" : "text-brown/60"
        )}
      >
        BEAUTY SALON
      </span>
    </span>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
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

  const solid = scrolled || location.pathname !== "/"

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
          solid
            ? "bg-cream/90 text-charcoal shadow-[0_1px_0_0_rgba(227,214,203,0.9)] backdrop-blur-md"
            : "bg-transparent text-ivory"
        )}
      >
        <div
          dir="ltr"
          className="mx-auto grid h-[74px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 lg:h-[120px] lg:px-[100px]"
        >
          <Link to="/" aria-label="سالن زیبایی بلا — صفحه اصلی" className="justify-self-start">
            <Wordmark tone={solid ? "dark" : "light"} />
          </Link>

          <nav dir="rtl" aria-label="منوی اصلی" className="hidden items-center gap-9 lg:flex xl:gap-11">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSection(item.id)}
                className={cn(
                  "group relative py-2 text-[13px] transition-opacity",
                  solid ? "text-brown/85 hover:text-charcoal" : "text-ivory/90 hover:text-ivory"
                )}
              >
                {item.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px w-0 bg-current transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2.5 justify-self-end">
            <Link
              to="/booking"
              className={cn(
                "hidden items-center gap-2 rounded-[10px] px-5 py-3 text-[12.5px] transition-all duration-300 sm:inline-flex",
                solid
                  ? "bg-charcoal text-ivory hover:bg-brown"
                  : "border border-ivory/45 bg-ivory/15 text-ivory backdrop-blur-sm hover:bg-ivory/25"
              )}
            >
              <CalendarDays className="size-[15px]" aria-hidden />
              رزرو نوبت
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-[10px] border transition lg:hidden",
                solid ? "border-line text-charcoal" : "border-ivory/40 text-ivory"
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
              <Wordmark tone="dark" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="بستن منو"
                className="inline-flex size-10 items-center justify-center rounded-[10px] border border-line text-brown"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <nav aria-label="منوی موبایل" className="mt-10 flex flex-col">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToSection(item.id)}
                  className="border-b border-line/70 px-1 py-4 text-right font-display text-xl text-brown transition hover:text-gold"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <Link
              to="/booking"
              onClick={() => setMenuOpen(false)}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-[10px] bg-charcoal px-6 py-4 text-sm text-ivory"
            >
              <CalendarDays className="size-4" aria-hidden />
              رزرو نوبت
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
