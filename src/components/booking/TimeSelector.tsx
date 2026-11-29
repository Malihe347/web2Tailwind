import { Clock } from "lucide-react"

import type { AvailabilitySlot } from "@/lib/api"
import { formatTime } from "@/lib/jalali"
import { toPersianDigits } from "@/lib/persian"
import { cn } from "@/lib/utils"

type TimeSelectorProps = {
  slots: AvailabilitySlot[]
  loading: boolean
  closed: boolean
  value: string
  onChange: (time: string) => void
  invalid?: boolean
}

export function TimeSelector({ slots, loading, closed, value, onChange, invalid }: TimeSelectorProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-4 gap-2" aria-busy="true" aria-label="در حال دریافت ساعت‌های خالی">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} className="shimmer h-11 rounded-xl" />
        ))}
      </div>
    )
  }

  if (closed) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-beige/40 px-4 py-4 text-[12px] leading-6 text-brown/60">
        سالن در این تاریخ تعطیل است. لطفاً روز دیگری را انتخاب کنید.
      </p>
    )
  }

  if (!slots.length) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-beige/40 px-4 py-4 text-[12px] leading-6 text-brown/60">
        برای مشاهده ساعت‌های آزاد، ابتدا تاریخ رزرو را انتخاب کنید.
      </p>
    )
  }

  const hasFreeSlot = slots.some((slot) => slot.available)

  return (
    <div>
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="انتخاب ساعت رزرو">
        {slots.map((slot) => {
          const selected = slot.time === value
          return (
            <button
              key={slot.time}
              type="button"
              disabled={!slot.available}
              onClick={() => onChange(slot.time)}
              aria-pressed={selected}
              aria-label={`${formatTime(slot.time)}${slot.available ? "" : slot.reason === "booked" ? " — رزرو شده" : " — گذشته"}`}
              className={cn(
                "flex h-11 items-center justify-center gap-1 rounded-xl border text-[12px] transition",
                selected
                  ? "border-gold bg-gold text-ivory"
                  : slot.available
                    ? "border-line bg-cream/50 text-brown hover:border-champagne hover:bg-cream"
                    : "cursor-not-allowed border-line/60 bg-beige/30 text-brown/30 line-through",
                invalid && !selected && "border-destructive/40"
              )}
            >
              {formatTime(slot.time)}
            </button>
          )
        })}
      </div>

      <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-brown/50">
        <Clock className="size-3" aria-hidden />
        ساعت کاری سالن: {toPersianDigits("10:00")} تا {toPersianDigits("20:00")} — روزهای جمعه تعطیل
      </p>

      {!hasFreeSlot && (
        <p className="mt-2 text-[11px] leading-6 text-destructive/80">
          تمام ساعت‌های این روز تکمیل شده است؛ لطفاً روز دیگری را انتخاب کنید.
        </p>
      )}
    </div>
  )
}
