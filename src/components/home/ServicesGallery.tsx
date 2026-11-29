import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { homeServices, siteImages } from "@/data/services"
import { cn } from "@/lib/utils"

const galleryImages = [siteImages.gallery.featured, ...siteImages.gallery.thumbs]

export function ServicesGallery() {
  // 0 = the featured portrait, 1..4 = the four thumbnails below it.
  const [activeImage, setActiveImage] = useState(0)
  const [activeService, setActiveService] = useState(0)

  const image = galleryImages[activeImage]
  const dotIndex = Math.max(0, activeImage - 1)

  const step = (direction: number) => {
    setActiveImage((current) => (current + direction + galleryImages.length) % galleryImages.length)
  }

  const selectService = (index: number) => {
    setActiveService(index)
    setActiveImage(Math.min(index + 1, galleryImages.length - 1))
  }

  return (
    <section id="services" className="scroll-mt-24 bg-cream pb-10 pt-8 lg:pb-[74px] lg:pt-[39px]">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[52px]">
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,867fr)_minmax(0,455fr)] lg:gap-[15px]">
          {/* Gallery — right column in the reference (first in RTL) */}
          <div id="gallery" className="scroll-mt-28">
            <div className="relative overflow-hidden rounded-[18px] bg-beige lg:rounded-[26px]">
              <div className="relative aspect-[514/293] w-full">
                <img
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  className="gallery-fade editorial-image absolute inset-0 h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />

                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="تصویر قبلی"
                  className="absolute left-[2.5%] top-[53.9%] flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#dcd9d4]/90 text-[#5c5a55] shadow-[0_6px_18px_-8px_rgba(60,50,44,0.55)] backdrop-blur-sm transition hover:bg-[#eae7e3] lg:size-[68px]"
                >
                  <ChevronLeft className="size-4 lg:size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="تصویر بعدی"
                  className="absolute right-[2.5%] top-[53.9%] flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#dcd9d4]/90 text-[#5c5a55] shadow-[0_6px_18px_-8px_rgba(60,50,44,0.55)] backdrop-blur-sm transition hover:bg-[#eae7e3] lg:size-[68px]"
                >
                  <ChevronRight className="size-4 lg:size-5" aria-hidden />
                </button>
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-2 lg:mt-[13px] lg:gap-[13px]">
              {siteImages.gallery.thumbs.map((thumb, index) => {
                const active = activeImage === index + 1
                return (
                  <button
                    key={thumb.src}
                    type="button"
                    onClick={() => setActiveImage(index + 1)}
                    aria-label={`نمایش تصویر ${index + 1}`}
                    aria-pressed={active}
                    className={cn(
                      "overflow-hidden rounded-[10px] transition-all duration-300 lg:rounded-[14px]",
                      active ? "opacity-100 ring-1 ring-gold" : "opacity-80 hover:opacity-100"
                    )}
                  >
                    <img
                      src={thumb.src}
                      alt=""
                      className="editorial-image aspect-[122/80] h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 lg:mt-[13px]">
              {siteImages.gallery.thumbs.map((thumb, index) => (
                <button
                  key={thumb.src}
                  type="button"
                  onClick={() => setActiveImage(index + 1)}
                  aria-label={`رفتن به تصویر ${index + 1}`}
                  className={cn(
                    "h-[6px] rounded-full transition-all duration-300",
                    index === dotIndex
                      ? "w-5 bg-white shadow-[0_0_0_1px_rgba(74,67,64,0.12)]"
                      : "w-[6px] bg-champagne"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Service list — left column in the reference (second in RTL) */}
          <ul className="flex flex-col">
            {homeServices.map((service, index) => {
              const active = activeService === index
              return (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => selectService(index)}
                    aria-pressed={active}
                    dir="ltr"
                    className={cn(
                      "group flex w-full items-center gap-4 rounded-[16px] px-2 py-3 text-left transition-colors duration-300 lg:gap-[2.45vw] lg:px-3 lg:py-2",
                      active ? "bg-ivory/70" : "hover:bg-ivory/45"
                    )}
                  >
                    <span className="size-[64px] shrink-0 overflow-hidden rounded-full bg-beige lg:size-[8vw]">
                      <img
                        src={service.thumb}
                        alt=""
                        className="editorial-image h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>

                    <span
                      dir="rtl"
                      className="min-w-0 flex-1 text-left font-display text-[17px] text-charcoal lg:text-[1.55vw]"
                    >
                      {service.name}
                    </span>

                    <ChevronRight
                      className={cn(
                        "size-4 shrink-0 transition-transform duration-300 lg:size-5",
                        active ? "text-charcoal" : "text-charcoal/45 group-hover:translate-x-1"
                      )}
                      aria-hidden
                    />
                  </button>
                </li>
              )
            })}

          </ul>
        </div>
      </div>
    </section>
  )
}
