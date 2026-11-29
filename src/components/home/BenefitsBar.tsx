import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type Benefit = {
  title: string
  description?: string
  Icon: LucideIcon
}

export function BenefitsBar({ items, className }: { items: Benefit[]; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[16px] bg-beige px-5 py-5 sm:rounded-[20px] sm:px-8 lg:py-[27px]",
        className
      )}
    >
      <ul className="grid gap-4 sm:grid-cols-3 sm:gap-0">
        {items.map(({ title, Icon }, index) => (
          <li
            key={title}
            className={cn(
              "flex items-center justify-center gap-2.5 text-center",
              index > 0 && "border-t border-charcoal/10 pt-4 sm:border-s sm:border-t-0 sm:pt-0"
            )}
          >
            <Icon className="size-[18px] shrink-0 text-brown/70" strokeWidth={1.1} aria-hidden />
            <span className="font-display text-[14px] text-brown lg:text-[15.5px]">{title}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
