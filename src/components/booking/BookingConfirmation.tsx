import { Link } from "react-router-dom"
import { ArrowLeft, CalendarCheck2, Check, Clock, Sparkles } from "lucide-react"

import type { Booking } from "@/lib/api"
import { formatJalaliLong, formatTime, fromIsoDate } from "@/lib/jalali"
import { formatPhoneForDisplay, toPersianDigits } from "@/lib/persian"

const STATUS_LABEL: Record<Booking["status"], string> = {
  pending: "در انتظار تأیید سالن",
  confirmed: "تأیید شده",
  cancelled: "لغو شده",
}

export function BookingConfirmation({ booking, onReset }: { booking: Booking; onReset: () => void }) {
  const rows = [
    { label: "خدمات", value: booking.services.map((service) => service.name).join("، ") },
    { label: "تاریخ", value: formatJalaliLong(fromIsoDate(booking.appointmentDate)) },
    { label: "ساعت", value: formatTime(booking.appointmentTime) },
    { label: "نام", value: booking.customerName },
    { label: "شماره موبایل", value: formatPhoneForDisplay(booking.phoneNumber) },
    ...(booking.notes ? [{ label: "توضیحات", value: booking.notes }] : []),
  ]

  return (
    <div className="overflow-hidden rounded-[1.8rem] border border-line/70 bg-ivory shadow-[0_40px_90px_-55px_rgba(73,55,45,0.65)] sm:rounded-[2.2rem]">
      <div className="relative bg-beige/50 px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold">
          <Check className="size-6" aria-hidden strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 font-display text-[1.4rem] leading-[1.6] text-charcoal sm:text-2xl">
          نوبت شما ثبت شد.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[12px] leading-7 text-brown/70 sm:text-[13px]">
          اطلاعات رزرو شما با موفقیت دریافت شد. برای هماهنگی نهایی با شما تماس خواهیم گرفت.
        </p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-ivory px-4 py-2 text-[11px] text-taupe">
          <Clock className="size-3.5" aria-hidden />
          وضعیت: {STATUS_LABEL[booking.status]}
        </span>
      </div>

      <div className="px-6 py-7 sm:px-10 sm:py-8">
        <dl className="divide-y divide-line/70">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
              <dt className="text-[11px] text-brown/55">{row.label}</dt>
              <dd className="max-w-[68%] text-left text-[12px] leading-6 text-charcoal">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-cream/50 px-4 py-3">
          <span className="flex items-center gap-2 text-[11px] text-brown/60">
            <CalendarCheck2 className="size-4 text-gold" aria-hidden />
            کد پیگیری
          </span>
          <span dir="ltr" className="font-display text-sm tracking-[0.2em] text-brown">
            {booking.reference}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[12px] text-ivory transition hover:bg-taupe"
          >
            <Sparkles className="size-4" aria-hidden />
            رزرو نوبت دیگر
          </button>
          <Link
            to="/"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-line px-6 py-3.5 text-[12px] text-brown transition hover:border-champagne hover:text-gold"
          >
            بازگشت به صفحه اصلی
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
        </div>

        <p className="mt-4 text-center text-[10px] leading-5 text-brown/45">
          اگر تا {toPersianDigits(24)} ساعت پس از ثبت درخواست با شما تماس نگرفتیم، لطفاً با سالن تماس بگیرید.
        </p>
      </div>
    </div>
  )
}
