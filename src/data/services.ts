export type GalleryImage = { src: string; alt: string }

export type HomeService = {
  id: string
  name: string
  summary: string
  thumb: string
  images: GalleryImage[]
}

const unsplash = (id: string, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`

export const siteImages = {
  hero: unsplash("1790009419892-f6f3fd516fb2", 2000),
  bookingHero: unsplash("1618220179428-22790b461013", 1800),
  about: unsplash("1634449571010-02389ed0f9b0", 1200),
  gallery: [
    { src: unsplash("1540555700478-4be289fbecef", 900), alt: "گل‌آرایی و جزئیات فضای سالن" },
    { src: unsplash("1613966802194-d46a163af70d", 900), alt: "میکاپ حرفه‌ای با تکنیک نود" },
    { src: unsplash("1604654894610-df63bc536371", 900), alt: "طراحی ناخن با رنگ‌های گرم" },
    { src: unsplash("1695527081848-1e46c06e6458", 900), alt: "براشینگ و استایل مو در سالن" },
    { src: unsplash("1583241800698-e8ab01830a07", 900), alt: "پالت رنگی و ابزار حرفه‌ای آرایش" },
    { src: unsplash("1610992015732-2449b76344bc", 900), alt: "لیفت و اکستنشن مژه" },
  ],
}

export const homeServices: HomeService[] = [
  {
    id: "makeup",
    name: "میکاپ حرفه‌ای",
    summary: "آرایش نود، عروس و مجلسی با تکنیک نور و بافت طبیعی پوست",
    thumb: unsplash("1487412947147-5cebf100ffc2", 400),
    images: [
      { src: unsplash("1487412947147-5cebf100ffc2"), alt: "پرتره میکاپ طبیعی" },
      { src: unsplash("1596462502278-27bfdc403348"), alt: "ابزار حرفه‌ای میکاپ" },
      { src: unsplash("1512496015851-a90fb38ba796"), alt: "پالت رنگ‌های گرم آرایش" },
      { src: unsplash("1516975080664-ed2fc6a32937"), alt: "جزئیات آرایش چشم" },
    ],
  },
  {
    id: "updo",
    name: "شینیون و استایل مو",
    summary: "شینیون عروس و مهمانی با فرم‌های نرم و ماندگاری بالا",
    thumb: unsplash("1526045478516-99145907023c", 400),
    images: [
      { src: unsplash("1526045478516-99145907023c"), alt: "شینیون عروس" },
      { src: unsplash("1632345031435-8727f6897d53"), alt: "بافت موی بلند" },
      { src: unsplash("1519699047748-de8e457a634e"), alt: "استایل موی موج‌دار" },
      { src: unsplash("1503236823255-94609f598e71"), alt: "پشت سر با شینیون کلاسیک" },
    ],
  },
  {
    id: "nails",
    name: "خدمات ناخن",
    summary: "مانیکور، پدیکور و طراحی ناخن با رنگ‌های شامپاینی",
    thumb: unsplash("1604654894610-df63bc536371", 400),
    images: [
      { src: unsplash("1604654894610-df63bc536371"), alt: "طراحی ناخن" },
      { src: unsplash("1519014816548-bf5fe059798b"), alt: "مانیکور تمیز و براق" },
      { src: unsplash("1571875257727-256c39da42af"), alt: "ناخن‌های کوتاه با لاک نود" },
      { src: unsplash("1616394584738-fc6e612e71b9"), alt: "جزئیات لاک و نگین ناخن" },
    ],
  },
  {
    id: "lashes",
    name: "اکستنشن و لیفت مژه",
    summary: "مژه‌های طبیعی، سبک و ماندگار با نگاهی بازتر",
    thumb: unsplash("1610992015732-2449b76344bc", 400),
    images: [
      { src: unsplash("1610992015732-2449b76344bc"), alt: "لیفت مژه" },
      { src: unsplash("1595476108010-b4d1f102b1b1"), alt: "اکستنشن مژه کلاسیک" },
      { src: unsplash("1457972729786-0411a3b2b626"), alt: "آرایش مژه و خط چشم" },
      { src: unsplash("1522337094846-8a818192de1f"), alt: "نگاه نزدیک به مژه‌ها" },
    ],
  },
  {
    id: "haircut",
    name: "کوتاهی مو",
    summary: "کوتاهی و لایه‌بندی متناسب با فرم صورت و جنس مو",
    thumb: unsplash("1580618672591-eb180b1a973f", 400),
    images: [
      { src: unsplash("1580618672591-eb180b1a973f"), alt: "کوتاهی مو در سالن" },
      { src: unsplash("1562322140-8baeececf3df"), alt: "کوتاهی و براشینگ" },
      { src: unsplash("1634449571010-02389ed0f9b0"), alt: "مراقبت و شستشوی حرفه‌ای مو" },
      { src: unsplash("1522336572468-97b06e8ef143"), alt: "جزئیات کوتاهی مو" },
    ],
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
  {
    id: "haircut",
    name: "کوتاهی مو",
    duration: "۴۵ دقیقه",
    thumb: unsplash("1580618672591-eb180b1a973f", 320),
  },
  {
    id: "blowout",
    name: "براشینگ و استایل مو",
    duration: "۶۰ دقیقه",
    thumb: unsplash("1695527081848-1e46c06e6458", 320),
  },
  {
    id: "updo",
    name: "شینیون",
    duration: "۹۰ دقیقه",
    thumb: unsplash("1526045478516-99145907023c", 320),
  },
  {
    id: "nails",
    name: "خدمات ناخن",
    duration: "۶۰ دقیقه",
    thumb: unsplash("1604654894610-df63bc536371", 320),
  },
  {
    id: "lashes",
    name: "خدمات مژه",
    duration: "۹۰ دقیقه",
    thumb: unsplash("1610992015732-2449b76344bc", 320),
  },
  {
    id: "makeup",
    name: "میکاپ",
    duration: "۷۵ دقیقه",
    thumb: unsplash("1487412947147-5cebf100ffc2", 320),
  },
]
