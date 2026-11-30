/**
 * Independent portfolio collection for every service category.
 *
 * Photographs live in `src/assets/portfolio/<category>/<style-slug>.jpg` and are
 * resolved at build time, so the site never loads a photograph from an external
 * host. A style without a matching file is skipped instead of rendered broken,
 * which is why the galleries can grow one upload at a time.
 */

export type PortfolioImage = {
  /** Bundled image URL (stable local asset, no remote host). */
  src: string
  /** Portfolio title shown to screen readers. */
  title: string
  /** Specific style of the category this photograph belongs to. */
  style: string
  /** Display order inside its category. */
  order: number
  alt: string
}

type StyleEntry = { slug: string; title: string }

const STYLES: Record<string, StyleEntry[]> = {
  nails: [
    { slug: "french-nails", title: "ناخن فرنچ" },
    { slug: "gel-polish", title: "ناخن ژلیش" },
    { slug: "nail-extensions", title: "کاشت ناخن" },
    { slug: "nail-art", title: "طراحی ناخن" },
    { slug: "chrome-nails", title: "ناخن کروم" },
    { slug: "natural-nails", title: "ناخن نچرال" },
    { slug: "minimal-nails", title: "طراحی مینیمال" },
    { slug: "fantasy-nails", title: "طراحی فانتزی" },
  ],
  lashes: [
    { slug: "spiky-lashes", title: "مژه اسپایکی" },
    { slug: "volume-lashes", title: "مژه والیوم" },
    { slug: "mega-volume-lashes", title: "مژه مگا والیوم" },
    { slug: "doll-eye-lashes", title: "مژه عروسکی" },
    { slug: "classic-lashes", title: "مژه کلاسیک" },
    { slug: "cat-eye-lashes", title: "مژه گربه‌ای" },
    { slug: "natural-lashes", title: "مژه نچرال" },
  ],
  hair: [
    { slug: "classic-updo", title: "شینیون کلاسیک" },
    { slug: "european-updo", title: "شینیون اروپایی" },
    { slug: "open-updo", title: "شینیون باز" },
    { slug: "closed-updo", title: "شینیون بسته" },
    { slug: "bridal-updo", title: "شینیون عروس" },
    { slug: "blowout", title: "براشینگ" },
    { slug: "curls-waves", title: "مدل‌های فر و ویو" },
    { slug: "party-hairstyle", title: "مدل‌های مجلسی" },
  ],
  makeup: [
    { slug: "light-makeup", title: "میکاپ لایت" },
    { slug: "smoky-makeup", title: "میکاپ اسموکی" },
    { slug: "bridal-makeup", title: "میکاپ عروس" },
    { slug: "party-makeup", title: "میکاپ مجلسی" },
    { slug: "natural-makeup", title: "میکاپ نچرال" },
    { slug: "glam-makeup", title: "میکاپ گلام" },
    { slug: "nude-makeup", title: "میکاپ نود" },
  ],
  haircut: [
    { slug: "layered-cut", title: "کوتاهی لیر" },
    { slug: "bob-cut", title: "کوتاهی باب" },
    { slug: "pixie-cut", title: "مدل پیکسی" },
    { slug: "bangs-cut", title: "کوتاهی چتری" },
    { slug: "long-layered", title: "مدل بلند و لایه‌ای" },
    { slug: "modern-cut", title: "کوتاهی مدرن" },
  ],
}

const files = import.meta.glob("../assets/portfolio/*/*.{jpg,jpeg,png,webp}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>

/** `category/slug` → bundled URL. */
const assets: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) {
  const match = path.match(/portfolio\/([^/]+)\/([^/]+)\.(?:jpe?g|png|webp)$/i)
  if (match) assets[`${match[1]}/${match[2]}`] = url
}

export const portfolio: Record<string, PortfolioImage[]> = Object.fromEntries(
  Object.entries(STYLES).map(([category, styles]) => [
    category,
    styles.flatMap((entry, index) => {
      const src = assets[`${category}/${entry.slug}`]
      if (!src) return []
      return [
        {
          src,
          title: entry.title,
          style: entry.slug,
          order: index + 1,
          alt: `${entry.title} — نمونه‌کار سالن زیبایی بلا`,
        },
      ]
    }),
  ])
)

export function portfolioFor(category: string): PortfolioImage[] {
  return portfolio[category] ?? []
}
