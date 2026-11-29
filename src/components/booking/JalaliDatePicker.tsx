import { useEffect, useRef, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

import {
  JALALI_MONTHS,
  WEEKDAY_LABELS,
  compareJalali,
  formatJalaliLong,
  isSameJalali,
  jalaliMonthLength,
  jalaliWeekday,
  todayJalali,
  type JalaliDate,
} from "@/lib/jalali"
import { toPersianDigits } from "@/lib/persian"
import { cn } from "@/lib/utils"

type JalaliDatePickerProps = {
  value: JalaliDate | null
  onChange: (date: JalaliDate) => void
  invalid?: boolean
}

export function JalaliDatePicker({ value, onChange, invalid }: JalaliDatePickerProps) {
  const today = todayJalali()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState({ jy: value?.jy ?? today.jy, jm: value?.jm ?? today.jm })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const shiftMonth = (direction: number) => {
    setView((current) => {
      let month = current.jm + direction
      let year = current.jy
      if (month < 1) {
        month = 12
        year -= 1
      } else if (month > 12) {
        month = 1
        year += 1
      }
      return { jy: year, jm: month }
    })
  }

  const daysInMonth = jalaliMonthLength(view.jy, view.jm)
  const leadingBlanks = jalaliWeekday({ jy: view.jy, jm: view.jm, jd: 1 })

  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const isDisabled = (day: number) => {
    const candidate: JalaliDate = { jy: view.jy, jm: view.jm, jd: day }
    if (compareJalali(candidate, today) < 0) return true
    return jalaliWeekday(candidate) === 6
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-2xl border bg-cream/60 px-4 py-3.5 text-right text-[13px] transition",
          invalid ? "border-destructive/60" : "border-line hover:border-champagne",
          open && "border-champagne bg-cream"
        )}
      >
        <span className={value ? "text-charcoal" : "text-brown/40"}>
          {value ? formatJalaliLong(value) : "تاریخ رزرو را انتخاب کنید"}
        </span>
        <CalendarDays className="size-4 shrink-0 text-taupe" aria-hidden />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="انتخاب تاریخ"
          className="animate-in fade-in zoom-in-95 absolute inset-x-0 top-full z-30 mt-2 rounded-[1.5rem] border border-line bg-ivory p-4 shadow-[0_35px_70px_-40px_rgba(73,55,45,0.75)] duration-200"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="ماه قبل"
              className="inline-flex size-8 items-center justify-center rounded-full border border-line text-brown/70 transition hover:border-gold/50 hover:text-gold"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
            <p className="font-display text-sm text-brown">
              {JALALI_MONTHS[view.jm - 1]} {toPersianDigits(view.jy)}
            </p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="ماه بعد"
              className="inline-flex size-8 items-center justify-center rounded-full border border-line text-brown/70 transition hover:border-gold/50 hover:text-gold"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] text-brown/45">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label}>{label.slice(0, 1)}</span>
            ))}
          </div>

          <div className="mt-1.5 grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (day === null) return <span key={`blank-${index}`} aria-hidden />
              const disabled = isDisabled(day)
              const selected = isSameJalali(value, { jy: view.jy, jm: view.jm, jd: day })
              const isToday = isSameJalali(today, { jy: view.jy, jm: view.jm, jd: day })

              return (
                <button
                  key={day}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange({ jy: view.jy, jm: view.jm, jd: day })
                    setOpen(false)
                  }}
                  aria-label={`${toPersianDigits(day)} ${JALALI_MONTHS[view.jm - 1]}`}
                  aria-pressed={selected}
                  className={cn(
                    "flex h-9 items-center justify-center rounded-xl text-[12px] transition",
                    disabled && "cursor-not-allowed text-brown/20",
                    !disabled && !selected && "text-brown hover:bg-beige",
                    selected && "bg-gold text-ivory",
                    isToday && !selected && "ring-1 ring-gold/40"
                  )}
                >
                  {toPersianDigits(day)}
                </button>
              )
            })}
          </div>

          <p className="mt-3 border-t border-line/70 pt-3 text-center text-[10px] leading-5 text-brown/45">
            روزهای جمعه سالن تعطیل است.
          </p>
        </div>
      )}
    </div>
  )
}
