import { Check } from "lucide-react"

import { SmartImage } from "@/components/common/SmartImage"
import { bookingServices } from "@/data/services"
import { cn } from "@/lib/utils"

type ServiceSelectorProps = {
  selected: string[]
  onToggle: (id: string) => void
  invalid?: boolean
}

export function ServiceSelector({ selected, onToggle, invalid }: ServiceSelectorProps) {
  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {bookingServices.map((service) => {
          const active = selected.includes(service.id)
          return (
            <button
              key={service.id}
              type="button"
              onClick={() => onToggle(service.id)}
              aria-pressed={active}
              className={cn(
                "group flex items-center gap-3 rounded-[12px] border p-2.5 text-right transition-all duration-300",
                active
                  ? "border-gold/60 bg-beige/50 shadow-[0_18px_40px_-32px_rgba(73,55,45,0.9)]"
                  : "border-line/80 bg-white/40 hover:border-champagne/80 hover:bg-white/70",
                invalid && !active && "border-destructive/40"
              )}
            >
              <SmartImage
                src={service.thumb}
                alt={service.name}
                wrapperClassName="size-11 shrink-0 rounded-full"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[13px] text-charcoal">{service.name}</span>
                <span className="mt-0.5 block text-[10px] text-brown/55">{service.duration}</span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
                  active ? "border-gold bg-gold text-ivory" : "border-line text-transparent group-hover:border-champagne"
                )}
              >
                <Check className="size-3" />
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 text-[10px] text-brown/50">می‌توانید بیش از یک خدمت را انتخاب کنید.</p>
    </div>
  )
}
