import { useEffect } from "react"
import { X } from "lucide-react"

type ImageLightboxProps = {
  src: string
  alt: string
  onClose: () => void
}

/**
 * Full-screen preview of a portfolio photograph. The photograph is never
 * cropped: `object-contain` plus a bounded box keeps the original aspect ratio
 * and shows the whole frame, with the salon's charcoal tone filling any space
 * the aspect ratio leaves around it.
 */
export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#2f2a26]/92 p-4 backdrop-blur-sm lg:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن تصویر بزرگ"
        className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-ivory/90 text-charcoal shadow-[0_10px_28px_-14px_rgba(0,0,0,0.6)] transition hover:bg-ivory lg:right-6 lg:top-6 lg:size-[52px]"
      >
        <X className="size-5" aria-hidden />
      </button>

      <img
        src={src}
        alt={alt}
        onClick={(event) => event.stopPropagation()}
        className="max-h-full max-w-full rounded-[12px] object-contain shadow-[0_40px_90px_-40px_rgba(0,0,0,0.75)]"
        decoding="async"
      />
    </div>
  )
}
