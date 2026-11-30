import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { Flower2, Gem, Heart } from "lucide-react"

import { BenefitsBar } from "@/components/home/BenefitsBar"
import { CinematicScroll } from "@/components/home/CinematicScroll"
import { Hero } from "@/components/home/Hero"
import { ServicesGallery } from "@/components/home/ServicesGallery"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"

const BENEFITS = [
  { title: "کیفیت بی‌نظیر", Icon: Gem },
  { title: "فضایی آرامش‌بخش", Icon: Flower2 },
  { title: "متخصصان حرفه‌ای", Icon: Heart },
]

export default function HomePage() {
  const location = useLocation()

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null
    if (!state?.scrollTo) {
      window.scrollTo({ top: 0, behavior: "auto" })
      return
    }

    const id = state.scrollTo
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
    return () => window.clearTimeout(timer)
    // Only on mount: later navigations within the page handle scrolling themselves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-cream">
      <Header />
      <main>
        <Hero />
        <ServicesGallery />
        <CinematicScroll />
        <section id="benefits" aria-label="مزیت‌های سالن بلا" className="scroll-mt-24 bg-cream">
          <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[52px]">
            <BenefitsBar items={BENEFITS} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
