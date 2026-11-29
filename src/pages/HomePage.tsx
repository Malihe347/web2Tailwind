import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { AboutSection } from "@/components/home/AboutSection"
import { BenefitsBar } from "@/components/home/BenefitsBar"
import { GallerySection } from "@/components/home/GallerySection"
import { Hero } from "@/components/home/Hero"
import { ServicesGallery } from "@/components/home/ServicesGallery"
import { Reveal } from "@/components/common/Reveal"
import { Flower2, Gem, Heart } from "lucide-react"

const BENEFITS = [
  { title: "کیفیت و ظرافت بی‌نظیر", description: "متریال اصل و ابزار حرفه‌ای", Icon: Gem },
  { title: "محیطی آرامش‌بخش", description: "فضایی گرم و آرام برای شما", Icon: Flower2 },
  { title: "متخصصان حرفه‌ای", description: "تیمی با سال‌ها تجربه", Icon: Heart },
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
        <AboutSection />
        <GallerySection />
        <section aria-label="مزیت‌های سالن بلا" className="bg-cream pb-20 sm:pb-24 lg:pb-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <Reveal>
              <BenefitsBar items={BENEFITS} />
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
