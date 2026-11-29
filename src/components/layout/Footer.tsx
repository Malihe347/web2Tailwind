import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Mail, MapPin, Phone, Send, X } from "lucide-react"

import { InstagramIcon, PinterestIcon, TikTokIcon, YouTubeIcon } from "@/components/common/SocialIcons"
import { ApiError, subscribeToNewsletter } from "@/lib/api"
import { toPersianDigits } from "@/lib/persian"
import { todayJalali } from "@/lib/jalali"

const POLICIES = {
  terms: {
    title: "قوانین و مقررات",
    paragraphs: [
      "رزرو نوبت از طریق این وب‌سایت به معنای ثبت درخواست است و پس از تماس همکاران ما با شما نهایی می‌شود.",
      "لطفاً در صورت تأخیر بیش از ۱۵ دقیقه، پیش از مراجعه با سالن هماهنگ کنید؛ در غیر این صورت ممکن است زمان نوبت به مراجعه‌کننده بعدی اختصاص یابد.",
      "لغو یا تغییر نوبت تا ۲۴ ساعت پیش از زمان رزرو بدون هزینه امکان‌پذیر است.",
      "خدمات ارائه‌شده بر اساس تعرفه روز سالن محاسبه می‌شود و پیش از شروع کار به اطلاع شما می‌رسد.",
    ],
  },
  privacy: {
    title: "حریم خصوصی",
    paragraphs: [
      "اطلاعاتی که در فرم رزرو وارد می‌کنید (نام، شماره موبایل و توضیحات) تنها برای هماهنگی نوبت و ارائه خدمات استفاده می‌شود.",
      "شماره تماس شما در اختیار هیچ شخص یا مجموعه ثالثی قرار نمی‌گیرد و برای ارسال پیامک‌های تبلیغاتی بدون اجازه شما استفاده نمی‌شود.",
      "می‌توانید در هر زمان درخواست حذف اطلاعات خود را از طریق ایمیل سالن ثبت کنید.",
      "عضویت در خبرنامه اختیاری است و با یک کلیک از هر ایمیل قابل لغو است.",
    ],
  },
} as const

type PolicyKey = keyof typeof POLICIES

const SOCIAL_LINKS = [
  { label: "اینستاگرام", href: "https://instagram.com", Icon: InstagramIcon },
  { label: "پینترست", href: "https://pinterest.com", Icon: PinterestIcon },
  { label: "تیک‌تاک", href: "https://tiktok.com", Icon: TikTokIcon },
  { label: "یوتیوب", href: "https://youtube.com", Icon: YouTubeIcon },
]

export function Footer() {
  const [email, setEmail] = useState("")
  const [newsletterState, setNewsletterState] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [newsletterMessage, setNewsletterMessage] = useState("")
  const [policy, setPolicy] = useState<PolicyKey | null>(null)

  useEffect(() => {
    if (!policy) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPolicy(null)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [policy])

  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (newsletterState === "loading") return

    setNewsletterState("loading")
    setNewsletterMessage("")

    try {
      const result = await subscribeToNewsletter(email)
      setNewsletterState("success")
      setNewsletterMessage(
        result.already ? "این ایمیل قبلاً در خبرنامه ثبت شده است." : "عضویت شما در خبرنامه ثبت شد. سپاسگزاریم."
      )
      setEmail("")
    } catch (error) {
      setNewsletterState("error")
      setNewsletterMessage(error instanceof ApiError ? error.message : "ثبت ایمیل انجام نشد. لطفاً دوباره تلاش کنید.")
    }
  }

  return (
    <footer id="contact" className="scroll-mt-24 border-t border-line/80 bg-cream">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.15fr_0.9fr_0.7fr_1.1fr] lg:gap-10">
          <div>
            <p dir="ltr" className="font-display text-xl font-semibold tracking-[0.34em] text-brown">
              BELLA
            </p>
            <p dir="ltr" className="mt-1.5 text-[9px] tracking-[0.34em] text-brown/55">
              BEAUTY SALON
            </p>
            <p className="mt-6 max-w-xs font-display text-lg leading-9 text-brown">با بلا، بدرخشید</p>
            <p className="mt-3 max-w-xs text-[13px] leading-7 text-brown/65">
              سالن زیبایی بلا، فضایی آرام برای تجربه‌ای حرفه‌ای از زیبایی؛ جایی که هر جزئیات برای شما طراحی شده است.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base text-brown">تماس با ما</h3>
            <ul className="mt-5 space-y-4 text-[13px] leading-6 text-brown/70">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-taupe" aria-hidden />
                <a href="tel:+982122112345" dir="ltr" className="transition hover:text-gold">
                  {toPersianDigits("021-2211-2345")}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-taupe" aria-hidden />
                <a href="mailto:hello@bellasalon.ir" dir="ltr" className="transition hover:text-gold">
                  hello@bellasalon.ir
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-taupe" aria-hidden />
                <span>تهران، خیابان ولیعصر، نبش کوچه بهار، پلاک {toPersianDigits(12)}</span>
              </li>
              <li className="text-[12px] text-brown/55">شنبه تا پنجشنبه، {toPersianDigits(10)} تا {toPersianDigits(20)}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base text-brown">ما را دنبال کنید</h3>
            <ul className="mt-5 space-y-3 text-[13px] text-brown/70">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-3 transition hover:text-gold"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-full border border-line text-taupe transition group-hover:border-gold/50 group-hover:text-gold">
                      <Icon className="size-4" />
                    </span>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base text-brown">عضویت در خبرنامه</h3>
            <p className="mt-3 text-[13px] leading-7 text-brown/65">
              از جدیدترین خدمات و پیشنهادهای ویژه ما باخبر شوید.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5">
              <div className="flex items-center gap-2 rounded-full border border-line bg-ivory/70 p-1.5 focus-within:border-champagne">
                <label htmlFor="newsletter-email" className="sr-only">
                  ایمیل شما
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (newsletterState !== "idle") setNewsletterState("idle")
                  }}
                  placeholder="ایمیل شما"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-right text-[13px] text-charcoal outline-none placeholder:text-brown/35"
                />
                <button
                  type="submit"
                  disabled={newsletterState === "loading"}
                  aria-label="عضویت در خبرنامه"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gold text-ivory transition hover:bg-taupe disabled:opacity-60"
                >
                  <Send className="size-4 -scale-x-100" aria-hidden />
                </button>
              </div>
              <p
                role="status"
                aria-live="polite"
                className={
                  newsletterState === "error"
                    ? "mt-3 text-[12px] leading-6 text-destructive"
                    : "mt-3 text-[12px] leading-6 text-taupe"
                }
              >
                {newsletterState === "loading" ? "در حال ثبت..." : newsletterMessage}
              </p>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line/70 pt-6 text-[11px] text-brown/55 sm:flex-row">
          <p>
            © {toPersianDigits(todayJalali().jy)} سالن زیبایی بلا. تمامی حقوق محفوظ است.
          </p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setPolicy("terms")} className="transition hover:text-gold">
              قوانین و مقررات
            </button>
            <span aria-hidden className="h-3 w-px bg-line" />
            <button type="button" onClick={() => setPolicy("privacy")} className="transition hover:text-gold">
              حریم خصوصی
            </button>
          </div>
          <Link to="/booking" className="transition hover:text-gold">
            رزرو نوبت
          </Link>
        </div>
      </div>

      {policy && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="policy-title">
          <button
            type="button"
            aria-label="بستن"
            onClick={() => setPolicy(null)}
            className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
          />
          <div className="animate-in fade-in zoom-in-95 relative max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] bg-ivory p-7 shadow-[0_40px_90px_-50px_rgba(73,55,45,0.8)] duration-200">
            <div className="flex items-start justify-between gap-4">
              <h3 id="policy-title" className="font-display text-xl text-brown">
                {POLICIES[policy].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicy(null)}
                aria-label="بستن"
                className="inline-flex size-9 items-center justify-center rounded-full border border-line text-brown/60 transition hover:text-gold"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="mt-5 space-y-3 text-[13px] leading-7 text-brown/75">
              {POLICIES[policy].paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
