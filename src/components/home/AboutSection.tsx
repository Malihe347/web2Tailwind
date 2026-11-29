import { Reveal } from "@/components/common/Reveal"
import { SmartImage } from "@/components/common/SmartImage"
import { siteImages } from "@/data/services"
import { toPersianDigits } from "@/lib/persian"

const STATS = [
  { value: "۱۰+", label: "سال تجربه" },
  { value: "۵٬۰۰۰+", label: "مشتری وفادار" },
  { value: "۲۰+", label: "متخصص حرفه‌ای" },
]

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 bg-beige/45 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <Reveal>
          <p className="text-[10px] tracking-[0.45em] text-gold">درباره بلا</p>
          <h2 className="mt-4 font-display text-[1.7rem] leading-[1.5] text-charcoal sm:text-4xl sm:leading-[1.4]">
            سالنی که برای آرامش شما ساخته شده است
          </h2>
          <p className="mt-5 text-[13px] leading-8 text-brown/75 sm:text-sm">
            بلا با این باور آغاز شد که زیبایی تنها یک تغییر ظاهری نیست؛ تجربه‌ای از آرامش، اعتماد و مراقبت است. فضای
            سالن با رنگ‌های گرم، نور ملایم و معماری منحنی طراحی شده تا از لحظهٔ ورود، حس امنیت و آرامش را به شما
            هدیه دهد.
          </p>
          <p className="mt-4 text-[13px] leading-8 text-brown/75 sm:text-sm">
            تیم ما از متخصصان میکاپ، مو، ناخن و مژه تشکیل شده است؛ هر یک با سال‌ها تجربه و نگاهی شخصی به چهرهٔ شما.
            متریال ما اصل و حرفه‌ای است و بهداشت، بخشی جدانشدنی از کار ماست.
          </p>

          <dl className="mt-9 grid grid-cols-3 gap-2 sm:gap-4">
            {STATS.map((stat, index) => (
              <div
                key={stat.label}
                className={index > 0 ? "border-s border-line/80 ps-3 sm:ps-5" : ""}
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-xl text-gold sm:text-2xl">{stat.value}</span>
                  <span className="mt-1 block text-[11px] text-brown/60">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-9 font-display text-base text-brown/70">
            با عشق، تیم بلا
            <span aria-hidden className="mr-2 inline-block text-gold">
              ♡
            </span>
          </p>
        </Reveal>

        <Reveal delay={140} className="relative">
          <div className="overflow-hidden rounded-[2rem] sm:rounded-[2.6rem]">
            <SmartImage
              src={siteImages.about}
              alt="متخصص سالن زیبایی بلا در حال استایل دادن به مو"
              wrapperClassName="aspect-[4/5] w-full"
            />
          </div>
          <div className="absolute -bottom-6 right-4 rounded-[1.4rem] border border-line/80 bg-ivory/95 px-6 py-4 shadow-[0_30px_60px_-40px_rgba(73,55,45,0.7)] backdrop-blur-sm sm:right-8">
            <p className="font-display text-lg text-brown">{toPersianDigits(10)}+ سال تجربه</p>
            <p className="mt-1 text-[11px] text-brown/60">در خدمت زیبایی شما</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
