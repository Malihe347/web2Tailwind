export type HomeService = {
  id: string
  name: string
  summary: string
  thumb: string
}

/**
 * The hero photograph is cropped out of the supplied reference screenshot
 * (public/images) so the site uses the exact art direction image. Portfolio
 * photographs live in `src/assets/portfolio` — see `src/data/portfolio.ts`.
 */
export const siteImages = {
  hero: "/images/hero-interior.jpg",
  bookingHero: "/images/hero-interior.jpg",
}

export const homeServices: HomeService[] = [
  {
    id: "makeup",
    name: "میکاپ",
    summary: "آرایش نود، عروس و مجلسی",
    thumb: "/images/service-1.jpg",
  },
  {
    id: "hair",
    name: "استایل مو",
    summary: "براشینگ، شینیون و بافت",
    thumb: "/images/service-2.jpg",
  },
  {
    id: "nails",
    name: "ناخن",
    summary: "مانیکور، پدیکور و طراحی",
    thumb: "/images/service-3.jpg",
  },
  {
    id: "lashes",
    name: "مژه",
    summary: "لیفت و اکستنشن مژه",
    thumb: "/images/service-4.jpg",
  },
  {
    id: "haircut",
    name: "کوتاهی مو",
    summary: "کوتاهی و لایه‌بندی تخصصی",
    thumb: "/images/service-5.jpg",
  },
]

export type BookingServiceOption = {
  id: string
  name: string
  duration: string
  thumb: string
}

/** Mirrors the catalog the API validates against. */
export const bookingServices: BookingServiceOption[] = [
  { id: "makeup", name: "میکاپ", duration: "۷۵ دقیقه", thumb: "/images/service-1.jpg" },
  { id: "blowout", name: "براشینگ و استایل مو", duration: "۶۰ دقیقه", thumb: "/images/service-2.jpg" },
  { id: "updo", name: "شینیون", duration: "۹۰ دقیقه", thumb: "/images/service-2.jpg" },
  { id: "nails", name: "خدمات ناخن", duration: "۶۰ دقیقه", thumb: "/images/service-3.jpg" },
  { id: "lashes", name: "خدمات مژه", duration: "۹۰ دقیقه", thumb: "/images/service-4.jpg" },
  { id: "haircut", name: "کوتاهی مو", duration: "۴۵ دقیقه", thumb: "/images/service-5.jpg" },
]
