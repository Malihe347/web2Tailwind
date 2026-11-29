export type GalleryImage = { src: string; alt: string }

export type HomeService = {
  id: string
  name: string
  summary: string
  thumb: string
}

/**
 * Every photograph below is cropped out of the supplied reference screenshots
 * (public/images), so the site uses the exact images from the art direction
 * rather than substitute stock photography.
 */
export const siteImages = {
  hero: "/images/hero-interior.jpg",
  bookingHero: "/images/hero-interior.jpg",
  gallery: {
    featured: { src: "/images/gallery-1.jpg", alt: "پرترهٔ مدل با موهای موج‌دار در سالن بلا" },
    thumbs: [
      { src: "/images/gallery-thumb-1.jpg", alt: "نمای نزدیک از استایل مو" },
      { src: "/images/gallery-thumb-2.jpg", alt: "جزئیات آرایش و مو" },
      { src: "/images/gallery-thumb-3.jpg", alt: "استایل موی مجلسی" },
      { src: "/images/gallery-thumb-4.jpg", alt: "پرترهٔ زیبایی در نور گرم" },
    ] as GalleryImage[],
  },
}

export const homeServices: HomeService[] = [
  {
    id: "makeup",
    name: "میکاپ",
    summary: "آرایش نود، عروس و مجلسی",
    thumb: "/images/service-1.jpg",
  },
  {
    id: "updo",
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
