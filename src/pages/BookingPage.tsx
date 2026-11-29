import { useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Award, BadgeCheck, Clock } from "lucide-react"

import { BenefitsBar } from "@/components/home/BenefitsBar"
import { Reveal } from "@/components/common/Reveal"
import { BookingForm } from "@/components/booking/BookingForm"
import { Footer } from "@/components/layout/Footer"
import { Header } from "@/components/layout/Header"
import { siteImages } from "@/data/services"

const BENEFITS = [
  { title: "تأیید سریع رزرو", description: "دریافت اطلاعات نوبت شما", Icon: BadgeCheck },
  { title: "زمان‌بندی منعطف", description: "انتخاب ساعت دلخواه شما", Icon: Clock },
  { title: "مراقبت حرفه‌ای", description: "تجربه بهترین خدمات زیبایی", Icon: Award },
]

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const preselectedService = searchParams.get("service") ?? undefined

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <section className="relative isolate flex min-h-[58vh] items-center justify-center overflow-hidden bg-charcoal pb-28 pt-32 text-center sm:min-h-[62vh] sm:pb-32">
        <img
          src={siteImages.bookingHero}
          alt="فضای لوکس سالن زیبایی بلا با گل‌آرایی و نور طبیعی"
          className="editorial-image absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(57,49,44,0.62) 0%, rgba(57,49,44,0.38) 45%, rgba(57,49,44,0.68) 100%)",
          }}
        />

        <div className="relative z-10 px-5 text-ivory">
          <p dir="ltr" className="text-[10px] tracking-[0.5em] text-champagne">
            BELLA BEAUTY SALON
          </p>
          <h1 className="mt-5 font-display text-[2rem] leading-[1.4] sm:text-5xl sm:leading-[1.3]">
            رزرو نوبت زیبایی
          </h1>
          <p className="mt-4 text-[13px] text-ivory/80 sm:text-[15px]">اجازه دهید از زیبایی شما مراقبت کنیم.</p>
          <span aria-hidden className="mx-auto mt-6 block h-px w-24 bg-champagne/60" />
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20 lg:-mt-20">
        <Reveal>
          <BookingForm preselectedService={preselectedService} />
        </Reveal>

        <Reveal delay={100} className="mt-8 sm:mt-10">
          <BenefitsBar items={BENEFITS} />
        </Reveal>
      </main>

      <Footer />
    </div>
  )
}
