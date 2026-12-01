import { clinic } from "@/content/clinic"

import { ArrowLeft, ChevronDown } from "./icons"

export function Hero() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink"
    >
      <img
        src="/images/hero.webp"
        alt="اتاق درمان مدرن کلینیک دندانپزشکی پیور اسمایل"
        width={1920}
        height={1280}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink/95 via-ink/65 to-ink/20" />
      <div className="absolute inset-x-0 top-0 -z-10 h-52 bg-gradient-to-b from-ink/80 via-ink/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-ink via-ink/60 to-transparent" />

      <div className="shell w-full pt-28 pb-36 lg:pt-32">
        <div className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.9rem,7vw,5.6rem)] leading-[1.04] font-medium text-white">
            {clinic.tagline}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg sm:leading-9">
            مراقبت‌های دندانپزشکی پیشرفته با لمسی مهربان، برای لبخندی سالم‌تر و
            درخشان‌تر.
          </p>
          <a href={clinic.phoneHref} className="group cta-solid mt-10">
            رزرو نوبت
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </a>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-7">
        <div className="shell flex items-center justify-start gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 text-white/80">
            <ChevronDown className="h-4 w-4 animate-bounce" />
          </span>
          <span className="text-[10px] tracking-[0.26em] text-white/60 sm:text-[11px]">
            برای کاوش اسکرول کنید
          </span>
        </div>
      </div>
    </section>
  )
}
