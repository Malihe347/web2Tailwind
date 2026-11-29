import { useEffect, useState, type FormEvent } from "react"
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
    <footer id="contact" className="relative scroll-mt-24 overflow-hidden bg-cream">
      {/* Faint floral line ornament, as in the reference art direction. */}
      <svg
        aria-hidden
        className="pointer-events-none absolute -bottom-10 left-[-40px] h-[320px] w-[320px] text-champagne/50"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
      >
        <path d="M100 190c0-46 0-84 0-110" />
        <path d="M100 96c-16-4-26-14-30-30 16 2 27 12 30 30Z" />
        <path d="M100 96c16-4 26-14 30-30-16 2-27 12-30 30Z" />
        <path d="M100 74c-12-6-18-18-18-34 14 6 20 18 18 34Z" />
        <path d="M100 74c12-6 18-18 18-34-14 6-20 18-18 34Z" />
        <path d="M100 60c0-14 6-24 16-30 2 14-4 25-16 30Z" />
        <circle cx="100" cy="42" r="6" />
      </svg>

      <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-12 pt-12 sm:px-8 lg:px-[52px] lg:pb-[54px] lg:pt-[52px]">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.75fr_1.15fr] lg:gap-10">
          {/* Brand */}
          <div>
            <p dir="ltr" className="font-latin text-[1.45rem] leading-none tracking-[0.24em] text-charcoal">
              BELLA
            </p>
            <p dir="ltr" className="mt-1.5 text-[8.5px] tracking-[0.42em] text-brown/60">
              BEAUTY SALON
            </p>
            <p className="mt-5 max-w-[240px] font-display text-[15px] leading-8 text-brown/80">
              زیبایی یک حس است؛ ما آن را برای شما می‌سازیم. ♡
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-[15px] text-charcoal">تماس با ما</h3>
            <ul className="mt-4 space-y-3 text-[12.5px] leading-6 text-brown/75">
              <li className="flex items-center gap-2.5">
                <Phone className="size-[15px] shrink-0 text-brown/50" aria-hidden />
                <a href="tel:+982122112345" dir="ltr" className="transition hover:text-gold">
                  {toPersianDigits("021-2211-2345")}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-[15px] shrink-0 text-brown/50" aria-hidden />
                <a href="mailto:hello@bellasalon.ir" dir="ltr" className="transition hover:text-gold">
                  hello@bellasalon.ir
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 size-[15px] shrink-0 text-brown/50" aria-hidden />
                <span>تهران، خیابان ولیعصر، نبش کوچه بهار، پلاک {toPersianDigits(12)}</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-display text-[15px] text-charcoal">ما را دنبال کنید</h3>
            <ul className="mt-4 flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-line text-brown/70 transition hover:border-gold/60 hover:text-gold"
                  >
                    <Icon className="size-[15px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-display text-[15px] text-charcoal">خبرنامه</h3>
            <p className="mt-3 text-[12.5px] leading-6 text-brown/70">
              از جدیدترین خدمات و پیشنهادهای ویژه باخبر شوید.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4">
              <div className="flex items-center gap-1.5 rounded-full border border-line bg-ivory/60 p-1.5 focus-within:border-champagne">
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
                  className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-[12.5px] text-charcoal outline-none placeholder:text-right placeholder:text-brown/40"
                />
                <button
                  type="submit"
                  disabled={newsletterState === "loading"}
                  aria-label="عضویت در خبرنامه"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-charcoal text-ivory transition hover:bg-brown disabled:opacity-60"
                >
                  <Send className="size-[14px] -scale-x-100" aria-hidden />
                </button>
              </div>
              <p
                role="status"
                aria-live="polite"
                className={
                  newsletterState === "error"
                    ? "mt-2 text-[11px] leading-5 text-destructive"
                    : "mt-2 text-[11px] leading-5 text-brown/60"
                }
              >
                {newsletterState === "loading" ? "در حال ثبت..." : newsletterMessage}
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative bg-champagne">
        <div
          dir="ltr"
          className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-2 px-5 py-6 text-[11.5px] text-brown/75 sm:flex-row sm:px-8 lg:px-[52px] lg:py-8"
        >
          <p dir="rtl">
            © {toPersianDigits(todayJalali().jy)} سالن زیبایی بلا. تمامی حقوق محفوظ است.
          </p>
          <div dir="rtl" className="flex items-center gap-4">
            <button type="button" onClick={() => setPolicy("privacy")} className="transition hover:text-charcoal">
              حریم خصوصی
            </button>
            <span aria-hidden className="h-3 w-px bg-brown/25" />
            <button type="button" onClick={() => setPolicy("terms")} className="transition hover:text-charcoal">
              قوانین و مقررات
            </button>
          </div>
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
          <div className="animate-in fade-in zoom-in-95 relative max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-[18px] bg-ivory p-7 shadow-[0_40px_90px_-50px_rgba(73,55,45,0.8)] duration-200">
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
