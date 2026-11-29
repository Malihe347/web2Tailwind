type IconProps = { className?: string }

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5.4" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function PinterestIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M10.2 20.2c.7-1.9 1.3-3.9 1.8-5.6" strokeLinecap="round" />
      <path
        d="M8.6 13.9c-.5-.8-.8-1.8-.8-2.8 0-2.7 2.1-4.7 4.7-4.7 2.3 0 4 1.6 4 3.9 0 2.9-1.6 5-3.7 5-1 0-1.8-.7-1.6-1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function TikTokIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <path d="M14.4 3.6v10.1a3.6 3.6 0 1 1-3.6-3.6c.3 0 .6 0 .9.1" strokeLinecap="round" />
      <path d="M14.4 3.6c.4 2.1 1.9 3.6 4 3.8" strokeLinecap="round" />
    </svg>
  )
}

export function YouTubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.4 9.6l4.4 2.4-4.4 2.4V9.6z" fill="currentColor" stroke="none" />
    </svg>
  )
}
