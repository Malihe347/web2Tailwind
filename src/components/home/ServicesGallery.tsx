import { useState } from "react"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"

import { ImageLightbox } from "@/components/ImageLightbox"
import { portfolioFor } from "@/data/portfolio"
import { homeServices } from "@/data/services"
import { cn } from "@/lib/utils"

/** The reference layout shows four thumbnails under the featured photograph. */
const THUMB_SLOTS = 4

export function ServicesGallery() {
  const [activeService, setActiveService] = useState(0)
  // Index inside the active service's own collection.
  const [activeImage, setActiveImage] = useState(0)
  // Photograph opened in the enlarged, uncropped preview.
  const [zoomed, setZoomed] = useState<{ src: string; alt: string } | null>(null)

  const service = homeServices[activeService]
  const images = portfolioFor(service.id)
  const image = images[activeImage]

  const selectService = (index: number) => {
    setActiveService(index)
    setActiveImage(0)
  }

  const step = (direction: number) => {
    if (images.length < 2) return
    setActiveImage((current) => (current + direction + images.length) % images.length)
  }

  const windowStart = Math.max(0, Math.min(activeImage, images.length - THUMB_SLOTS))
  const thumbs = images.slice(windowStart, windowStart + THUMB_SLOTS)

  return (
    <section id="services" className="scroll-mt-24 bg-cream pb-10 pt-8 lg:pb-[74px] lg:pt-[39px]">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-[52px]">
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,867fr)_minmax(0,455fr)] lg:gap-[15px]">
          {/* Gallery — right column in the reference (first in RTL) */}
          <div id="gallery" className="scroll-mt-28">
            <div className="relative overflow-hidden rounded-[18px] bg-beige lg:rounded-[26px]">
              <div className="relative aspect-[514/293] w-full">
                {image ? (
                  <button
                    type="button"
                    onClick={() => setZoomed({ src: image.src, alt: image.alt })}
                    aria-label={`نمایش بزرگ تصویر ${image.title}`}
                    className="absolute inset-0 block h-full w-full cursor-zoom-in"
                  >
                    <img
                      key={image.src}
                      src={image.src}
                      alt={image.alt}
                      className="gallery-fade editorial-image h-full w-full object-contain"
                      loading="eager"
                      decoding="async"
                    />
                  </button>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8 text-center">
                    <Sparkles className="size-5 text-gold" aria-hidden />
                    <p className="font-display text-[17px] text-brown lg:text-[21px]">{service.name}</p>
                    <p className="text-[11.5px] leading-6 text-brown/70 lg:text-[12.5px]">
                      نمونه‌کارهای این بخش به‌زودی اضافه می‌شود.
                    </p>
                  </div>
                )}

                {images.length > 1 && (
                  <>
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
                  </>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <>
                <div
                  className="mt-2.5 grid gap-2 lg:mt-[13px] lg:gap-[13px]"
                  style={{ gridTemplateColumns: `repeat(${thumbs.length}, minmax(0, 1fr))` }}
                >
                  {thumbs.map((thumb, index) => {
                    const position = windowStart + index
                    const active = activeImage === position
                    return (
                      <button
                        key={thumb.src}
                        type="button"
                        onClick={() => setActiveImage(position)}
                        aria-label={thumb.title}
                        aria-pressed={active}
                        className={cn(
                          "overflow-hidden rounded-[10px] bg-beige transition-all duration-300 lg:rounded-[14px]",
                          active ? "opacity-100 ring-1 ring-gold" : "opacity-80 hover:opacity-100"
                        )}
                      >
                        <img
                          src={thumb.src}
                          alt=""
                          className="editorial-image aspect-[122/80] h-full w-full object-contain"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    )
                  })}
                </div>

                <div className="mt-3 flex items-center justify-center gap-2 lg:mt-[13px]">
                  {images.map((item, index) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`رفتن به تصویر ${index + 1}`}
                      className={cn(
                        "h-[6px] rounded-full transition-all duration-300",
                        index === activeImage
                          ? "w-5 bg-white shadow-[0_0_0_1px_rgba(74,67,64,0.12)]"
                          : "w-[6px] bg-champagne"
                      )}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Service list — left column in the reference (second in RTL) */}
          <ul className="flex flex-col">
            {homeServices.map((item, index) => {
              const active = activeService === index
              return (
                <li key={item.id}>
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
                        src={item.thumb}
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
                      {item.name}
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

      {zoomed && <ImageLightbox src={zoomed.src} alt={zoomed.alt} onClose={() => setZoomed(null)} />}
    </section>
  )
}
