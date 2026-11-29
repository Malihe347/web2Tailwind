import { Reveal } from "@/components/common/Reveal"
import { SmartImage } from "@/components/common/SmartImage"
import { siteImages } from "@/data/services"

export function GallerySection() {
  return (
    <section id="gallery" className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="text-[10px] tracking-[0.45em] text-gold">گالری</p>
          <h2 className="mt-4 font-display text-[1.7rem] leading-[1.5] text-charcoal sm:text-4xl sm:leading-[1.4]">
            لحظه‌هایی از دنیای بلا
          </h2>
          <p className="mt-4 text-[13px] leading-8 text-brown/70 sm:text-sm">
            نگاهی به جزئیات کار ما؛ از بافت طبیعی پوست و درخشش مو تا آرامش فضای سالن.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 md:grid-cols-3">
          {siteImages.gallery.map((image, index) => (
            <Reveal key={image.src} delay={index * 60}>
              <figure className="group relative overflow-hidden rounded-[1.4rem] bg-beige sm:rounded-[1.8rem]">
                <SmartImage
                  src={image.src}
                  alt={image.alt}
                  wrapperClassName="aspect-[3/4] w-full"
                  className="transition-transform duration-[900ms] group-hover:scale-[1.05]"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-[linear-gradient(to_top,rgba(57,49,44,0.6),transparent)] p-4 text-[11px] text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {image.alt}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
