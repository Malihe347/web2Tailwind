import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

import { Reveal } from "@/components/common/Reveal"
import { SmartImage } from "@/components/common/SmartImage"
import { homeServices } from "@/data/services"
import { toPersianDigits } from "@/lib/persian"
import { cn } from "@/lib/utils"

export function ServicesGallery() {
  const [activeService, setActiveService] = useState(0)
  const [activeImage, setActiveImage] = useState(0)

  const service = homeServices[activeService]
  const image = service.images[activeImage]

  const selectService = (index: number) => {
    setActiveService(index)
    setActiveImage(0)
  }

  const step = (direction: number) => {
    setActiveImage((current) => (current + direction + service.images.length) % service.images.length)
  }

  return (
    <section id="services" className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="max-w-2xl">
          <p className="text-[10px] tracking-[0.45em] text-gold">خدمات ما</p>
          <h2 className="mt-4 font-display text-[1.7rem] leading-[1.5] text-charcoal sm:text-4xl sm:leading-[1.4]">
            هر خدمت، یک تجربهٔ اختصاصی
          </h2>
          <p className="mt-4 text-[13px] leading-8 text-brown/70 sm:text-sm">
            از میکاپ نود و طبیعی تا شینیون عروس؛ هر خدمت در بلا با ابزار حرفه‌ای، متریال اصل و نگاهی هنرمندانه انجام
            می‌شود.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[0.92fr_1.08fr] lg:items-start lg:gap-14">
          {/* Service list — right column in RTL */}
          <Reveal className="order-2 lg:order-1">
            <div className="rounded-[2rem] border border-line/70 bg-ivory/60 p-2.5 sm:p-3.5">
              <ul className="flex flex-col gap-1.5">
                {homeServices.map((item, index) => {
                  const active = index === activeService
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => selectService(index)}
                        aria-pressed={active}
                        className={cn(
                          "group flex w-full items-center gap-3.5 rounded-[1.4rem] p-2.5 text-right transition-all duration-300 sm:gap-4 sm:p-3",
                          active
                            ? "bg-cream shadow-[0_20px_45px_-34px_rgba(73,55,45,0.9)] ring-1 ring-gold/25"
                            : "hover:bg-cream/70"
                        )}
                      >
                        <SmartImage
                          src={item.thumb}
                          alt={item.name}
                          wrapperClassName="size-14 shrink-0 rounded-2xl sm:size-16"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[10px] text-taupe/80">{toPersianDigits(index + 1)}</span>
                            <span className="block font-display text-[15px] text-charcoal sm:text-base">
                              {item.name}
                            </span>
                          </span>
                          <span className="mt-1 hidden text-[11px] leading-5 text-brown/60 sm:block">
                            {item.summary}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                            active
                              ? "border-gold bg-gold text-ivory"
                              : "border-line text-brown/45 group-hover:border-gold/40 group-hover:text-gold"
                          )}
                        >
                          <ArrowLeft className="size-4" />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <Link
                to="/booking"
                className="mt-1.5 flex items-center justify-center gap-2 rounded-[1.4rem] border border-dashed border-line px-4 py-3.5 text-[12px] text-brown/70 transition hover:border-gold/50 hover:text-gold"
              >
                <CalendarDays className="size-4" aria-hidden />
                رزرو نوبت برای این خدمات
              </Link>
            </div>
          </Reveal>

          {/* Interactive gallery — left column in RTL */}
          <Reveal delay={120} className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-[2rem] bg-beige sm:rounded-[2.4rem]">
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/5.2]">
                <img
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  className="gallery-fade editorial-image absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-2/5"
                  style={{ backgroundImage: "linear-gradient(to top, rgba(57,49,44,0.72), transparent)" }}
                />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
                  <div className="text-ivory">
                    <p className="text-[9px] tracking-[0.35em] text-champagne">
                      {toPersianDigits(activeImage + 1)} / {toPersianDigits(service.images.length)}
                    </p>
                    <p className="mt-1.5 font-display text-base sm:text-lg">{service.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="تصویر قبلی"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-ivory/35 bg-charcoal/20 text-ivory backdrop-blur-sm transition hover:border-ivory/70 hover:bg-charcoal/35"
                    >
                      <ChevronRight className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="تصویر بعدی"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-ivory/35 bg-charcoal/20 text-ivory backdrop-blur-sm transition hover:border-ivory/70 hover:bg-charcoal/35"
                    >
                      <ChevronLeft className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-4 gap-2.5 sm:gap-3">
              {service.images.map((thumb, index) => (
                <button
                  key={thumb.src}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`نمایش تصویر ${toPersianDigits(index + 1)} ${service.name}`}
                  aria-pressed={index === activeImage}
                  className={cn(
                    "relative overflow-hidden rounded-xl transition-all duration-300",
                    index === activeImage
                      ? "ring-2 ring-gold ring-offset-2 ring-offset-cream"
                      : "opacity-65 hover:opacity-100"
                  )}
                >
                  <img
                    src={thumb.src}
                    alt=""
                    className="editorial-image aspect-[4/3] h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2" aria-hidden>
                {service.images.map((thumb, index) => (
                  <span
                    key={thumb.src}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      index === activeImage ? "w-6 bg-gold" : "w-1.5 bg-line"
                    )}
                  />
                ))}
              </div>
              <Link
                to={`/booking?service=${service.id}`}
                className="inline-flex items-center gap-2 text-[12px] text-brown/70 transition hover:text-gold"
              >
                رزرو این خدمت
                <ArrowLeft className="size-3.5" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
