import { useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Award, BadgeCheck, Clock } from "lucide-react"

import { BenefitsBar } from "@/components/home/BenefitsBar"
import { Reveal } from "@/components/common/Reveal"
import { BookingForm } from "@/components/booking/BookingForm"
import { Header } from "@/components/layout/Header"
import { siteImages } from "@/data/services"

const BENEFITS = [
  { title: "تأیید سریع رزرو", Icon: BadgeCheck },
  { title: "زمان‌بندی منعطف", Icon: Clock },
  { title: "مراقبت حرفه‌ای", Icon: Award },
]

export default function BookingPage() {
  const [searchParams] = useSearchParams()
  const preselectedService = searchParams.get("service") ?? undefined

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  return (
    <div className="relative min-h-screen bg-charcoal">
      <img
        src={siteImages.bookingHero}
        alt="فضای لوکس سالن زیبایی بلا"
        className="editorial-image fixed inset-0 h-full w-full object-cover"
        fetchPriority="high"
      />
      <div aria-hidden className="fixed inset-0 bg-[#3a312c]/45" />

      <Header />

      <main className="relative z-10 px-4 pb-12 pt-[104px] sm:px-6 lg:pb-16 lg:pt-[140px]">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="text-center text-ivory">
            <h1 className="text-[1.9rem] leading-[1.5] sm:text-[2.5rem] lg:text-[2.9rem]">رزرو نوبت زیبایی</h1>
            <p className="mx-auto mt-3 max-w-md text-[12.5px] leading-7 text-ivory/80 sm:text-[13.5px]">
              اجازه دهید از زیبایی شما مراقبت کنیم؛ خدمت، تاریخ و ساعت دلخواه خود را انتخاب کنید.
            </p>
          </div>

          <Reveal className="mt-7 lg:mt-9">
            <BookingForm preselectedService={preselectedService} />
          </Reveal>

          <Reveal delay={100} className="mt-6 lg:mt-7">
            <BenefitsBar items={BENEFITS} />
          </Reveal>
        </div>
      </main>
    </div>
  )
}
