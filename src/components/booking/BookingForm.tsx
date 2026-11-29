import { useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, Loader2, Sparkles } from "lucide-react"

import { JalaliDatePicker } from "@/components/booking/JalaliDatePicker"
import { ServiceSelector } from "@/components/booking/ServiceSelector"
import { TimeSelector } from "@/components/booking/TimeSelector"
import { BookingConfirmation } from "@/components/booking/BookingConfirmation"
import { ApiError, createBooking, getAvailability, type Availability, type Booking } from "@/lib/api"
import { toIsoDate, type JalaliDate } from "@/lib/jalali"
import { normalizePhone, toPersianDigits } from "@/lib/persian"
import { bookingServices } from "@/data/services"
import { cn } from "@/lib/utils"

type Errors = Record<string, string>

const FIELD_CLASS =
  "w-full rounded-2xl border border-line bg-cream/60 px-4 py-3.5 text-[13px] text-charcoal outline-none transition placeholder:text-brown/35 focus:border-champagne focus:bg-cream"

export function BookingForm({ preselectedService }: { preselectedService?: string }) {
  const [services, setServices] = useState<string[]>(() =>
    preselectedService && bookingServices.some((service) => service.id === preselectedService)
      ? [preselectedService]
      : []
  )
  const [date, setDate] = useState<JalaliDate | null>(null)
  const [time, setTime] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [alternatives, setAlternatives] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  const isoDate = date ? toIsoDate(date) : null

  useEffect(() => {
    if (!isoDate) return

    let cancelled = false

    const loadSlots = async () => {
      setAvailabilityLoading(true)
      setTime("")
      try {
        const data = await getAvailability(isoDate)
        if (!cancelled) setAvailability(data)
      } catch (error) {
        if (cancelled) return
        setAvailability(null)
        setErrors((current) => ({
          ...current,
          appointment_time:
            error instanceof ApiError ? error.message : "دریافت ساعت‌های خالی انجام نشد. لطفاً دوباره تلاش کنید.",
        }))
      } finally {
        if (!cancelled) setAvailabilityLoading(false)
      }
    }

    void loadSlots()

    return () => {
      cancelled = true
    }
  }, [isoDate])

  const toggleService = (id: string) => {
    setServices((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
    setErrors((current) => {
      const next = { ...current }
      delete next.selected_services
      return next
    })
  }

  const validate = () => {
    const next: Errors = {}
    if (!services.length) next.selected_services = "حداقل یک خدمت را انتخاب کنید."
    if (!date) next.appointment_date = "تاریخ رزرو را انتخاب کنید."
    if (!time) next.appointment_time = "ساعت رزرو را انتخاب کنید."
    if (name.trim().length < 3) next.customer_name = "نام و نام خانوادگی را کامل وارد کنید."
    if (!/^09\d{9}$/.test(normalizePhone(phone))) next.phone_number = "شماره موبایل معتبر نیست؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹"
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validate()
    setErrors(nextErrors)
    setAlternatives([])
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await createBooking({
        customer_name: name.trim(),
        phone_number: normalizePhone(phone),
        selected_services: services,
        appointment_date: toIsoDate(date as JalaliDate),
        appointment_time: time,
        customer_notes: notes.trim(),
      })
      setBooking(result.booking)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "slot_taken") {
          setErrors({ appointment_time: error.message })
          setAlternatives(error.alternatives)
          setTime("")
          if (isoDate) {
            setAvailabilityLoading(true)
            getAvailability(isoDate)
              .then(setAvailability)
              .catch(() => setAvailability(null))
              .finally(() => setAvailabilityLoading(false))
          }
        } else if (error.code === "validation_failed" && error.fields) {
          setErrors(error.fields)
        } else {
          setErrors({ form: error.message })
        }
      } else {
        setErrors({ form: "ثبت نوبت انجام نشد. لطفاً دوباره تلاش کنید." })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setBooking(null)
    setServices([])
    setDate(null)
    setTime("")
    setName("")
    setPhone("")
    setNotes("")
    setErrors({})
    setAlternatives([])
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (booking) {
    return <BookingConfirmation booking={booking} onReset={reset} />
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[1.8rem] border border-line/70 bg-ivory p-4 shadow-[0_40px_90px_-55px_rgba(73,55,45,0.65)] sm:rounded-[2.2rem] sm:p-7 lg:p-9"
    >
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-0">
        {/* Services — right column in RTL */}
        <section aria-labelledby="services-heading" className="lg:pl-9">
          <header className="mb-4 flex items-center gap-2">
            <Sparkles className="size-4 text-gold" aria-hidden />
            <h2 id="services-heading" className="font-display text-lg text-charcoal">
              انتخاب خدمات
            </h2>
          </header>
          <ServiceSelector
            selected={services}
            onToggle={toggleService}
            invalid={Boolean(errors.selected_services)}
          />
          {errors.selected_services && (
            <p className="mt-2 text-[11px] text-destructive">{errors.selected_services}</p>
          )}
        </section>

        {/* Details — left column in RTL */}
        <section
          aria-labelledby="details-heading"
          className="border-t border-line/70 pt-7 lg:border-s lg:border-t-0 lg:pe-9 lg:pt-0"
        >
          <header className="mb-4 flex items-center gap-2">
            <span aria-hidden className="h-px w-5 bg-gold/60" />
            <h2 id="details-heading" className="font-display text-lg text-charcoal">
              اطلاعات رزرو
            </h2>
          </header>

          {errors.form && (
            <p role="alert" className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12px] leading-6 text-destructive">
              {errors.form}
            </p>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="appointment-date" className="mb-2 block text-[12px] text-brown/70">
                تاریخ رزرو
              </label>
              <div id="appointment-date">
                <JalaliDatePicker
                  value={date}
                  onChange={(value) => {
                    setDate(value)
                    setErrors((current) => {
                      const next = { ...current }
                      delete next.appointment_date
                      delete next.appointment_time
                      return next
                    })
                  }}
                  invalid={Boolean(errors.appointment_date)}
                />
              </div>
              {errors.appointment_date && (
                <p className="mt-1.5 text-[11px] text-destructive">{errors.appointment_date}</p>
              )}
            </div>

            <div>
              <span className="mb-2 block text-[12px] text-brown/70">ساعت رزرو</span>
              <TimeSelector
                slots={availability?.slots ?? []}
                loading={availabilityLoading}
                closed={Boolean(availability?.closed)}
                value={time}
                onChange={(value) => {
                  setTime(value)
                  setAlternatives([])
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.appointment_time
                    return next
                  })
                }}
                invalid={Boolean(errors.appointment_time)}
              />
              {errors.appointment_time && (
                <p className="mt-1.5 text-[11px] text-destructive">{errors.appointment_time}</p>
              )}
              {alternatives.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] text-brown/60">ساعت‌های پیشنهادی:</span>
                  {alternatives.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setTime(slot)
                        setAlternatives([])
                        setErrors((current) => {
                          const next = { ...current }
                          delete next.appointment_time
                          return next
                        })
                      }}
                      className="rounded-full border border-gold/50 px-3 py-1 text-[11px] text-gold transition hover:bg-gold hover:text-ivory"
                    >
                      {toPersianDigits(slot)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label htmlFor="customer-name" className="mb-2 block text-[12px] text-brown/70">
                  نام و نام خانوادگی
                </label>
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setErrors((current) => {
                      const next = { ...current }
                      delete next.customer_name
                      return next
                    })
                  }}
                  aria-invalid={Boolean(errors.customer_name) || undefined}
                  placeholder="مثلاً نگار احمدی"
                  className={cn(FIELD_CLASS, errors.customer_name && "border-destructive/60")}
                />
                {errors.customer_name && (
                  <p className="mt-1.5 text-[11px] text-destructive">{errors.customer_name}</p>
                )}
              </div>

              <div>
                <label htmlFor="customer-phone" className="mb-2 block text-[12px] text-brown/70">
                  شماره موبایل
                </label>
                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    setErrors((current) => {
                      const next = { ...current }
                      delete next.phone_number
                      return next
                    })
                  }}
                  aria-invalid={Boolean(errors.phone_number) || undefined}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  className={cn(FIELD_CLASS, "text-right", errors.phone_number && "border-destructive/60")}
                />
                {errors.phone_number && (
                  <p className="mt-1.5 text-[11px] text-destructive">{errors.phone_number}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="customer-notes" className="mb-2 block text-[12px] text-brown/70">
                توضیحات <span className="text-brown/40">(اختیاری)</span>
              </label>
              <textarea
                id="customer-notes"
                name="notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="اگر درخواست خاصی دارید، برای ما بنویسید..."
                className={cn(FIELD_CLASS, "resize-none leading-7")}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 text-[13px] text-ivory transition-all duration-300 hover:bg-taupe hover:shadow-[0_22px_40px_-22px_rgba(169,140,119,0.95)] disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  در حال ثبت نوبت...
                </>
              ) : (
                <>
                  تأیید و ثبت نوبت
                  <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
                </>
              )}
            </button>

            <p className="text-center text-[10px] leading-5 text-brown/45">
              با ثبت نوبت، درخواست شما برای هماهنگی نهایی با شما تماس گرفته می‌شود.
            </p>
          </div>
        </section>
      </div>
    </form>
  )
}
