import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type Benefit = {
  title: string
  description: string
  Icon: LucideIcon
}

export function BenefitsBar({ items, className }: { items: Benefit[]; className?: string }) {
  return (
    <div className={cn("rounded-[1.8rem] border border-line/70 bg-beige/60 px-4 py-7 sm:rounded-[2rem] sm:px-8", className)}>
      <ul className="grid gap-7 sm:grid-cols-3 sm:gap-0">
        {items.map(({ title, description, Icon }, index) => (
          <li
            key={title}
            className={cn(
              "flex flex-col items-center gap-2.5 text-center sm:px-5",
              index > 0 && "border-t border-line/80 pt-7 sm:border-s sm:border-t-0 sm:pt-0"
            )}
          >
            <Icon className="size-6 text-gold" strokeWidth={1.1} aria-hidden />
            <p className="font-display text-[15px] text-brown">{title}</p>
            <p className="text-[11px] leading-6 text-brown/60">{description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
