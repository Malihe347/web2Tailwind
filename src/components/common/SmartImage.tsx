import { useState } from "react"

import { cn } from "@/lib/utils"

type SmartImageProps = {
  src: string
  alt: string
  className?: string
  /** Applied to the wrapping element. */
  wrapperClassName?: string
  eager?: boolean
  sizes?: string
}

/**
 * Image with a warm champagne shimmer while it loads, so galleries never
 * flash an empty beige box.
 */
export function SmartImage({ src, alt, className, wrapperClassName, eager, sizes }: SmartImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <span className={cn("relative block overflow-hidden bg-beige", wrapperClassName)}>
      {!loaded && <span aria-hidden className="shimmer absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "editorial-image h-full w-full object-cover transition-opacity duration-700",
          loaded ? "opacity-100" : "opacity-0",
          className
        )}
      />
    </span>
  )
}
