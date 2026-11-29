import { toPersianDigits } from "@/lib/persian"

/**
 * Jalali (Solar Hijri) calendar helpers.
 * Conversion follows the well-known Borkowski algorithm used by jalaali-js.
 */

export type JalaliDate = { jy: number; jm: number; jd: number }
export type GregorianDate = { gy: number; gm: number; gd: number }

export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
]

/** Persian week starts on Saturday. */
export const WEEKDAY_LABELS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"]

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324,
  2394, 2456, 3178,
]

const div = (a: number, b: number) => Math.trunc(a / b)
const mod = (a: number, b: number) => a - Math.trunc(a / b) * b

function jalCal(jy: number, withoutLeap = false) {
  const bl = BREAKS.length
  const gy = jy + 621
  let leapJ = -14
  let jp = BREAKS[0]
  let jump = 0

  if (jy < jp || jy >= BREAKS[bl - 1]) throw new Error(`Invalid Jalali year: ${jy}`)

  for (let i = 1; i < bl; i += 1) {
    const jm = BREAKS[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }

  let n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG

  let leap = 0
  if (!withoutLeap) {
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
    leap = mod(mod(n + 1, 33) - 1, 4)
    if (leap === -1) leap = 4
  }

  return { leap, gy, march }
}

function g2d(gy: number, gm: number, gd: number) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

function d2g(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const gd = div(mod(i, 153), 5) + 1
  const gm = mod(div(i, 153), 12) + 1
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gy, gm, gd }
}

function j2d(jy: number, jm: number, jd: number) {
  const r = jalCal(jy, true)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}

function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).gy
  let jy = gy - 621
  const r = jalCal(jy, false)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f

  if (k >= 0) {
    if (k <= 185) {
      return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }
    }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }

  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 }
}

export function toJalali(gy: number, gm: number, gd: number): JalaliDate {
  return d2j(g2d(gy, gm, gd))
}

export function toGregorian(jy: number, jm: number, jd: number): GregorianDate {
  return d2g(j2d(jy, jm, jd))
}

export function isLeapJalaliYear(jy: number) {
  return jalCal(jy, false).leap === 0
}

export function jalaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  return isLeapJalaliYear(jy) ? 30 : 29
}

/** Weekday index where 0 = Saturday … 6 = Friday. */
export function jalaliWeekday(j: JalaliDate) {
  const g = toGregorian(j.jy, j.jm, j.jd)
  const day = new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay()
  return (day + 1) % 7
}

/** Today's date in the salon's timezone (Asia/Tehran). */
export function todayJalali(): JalaliDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date())
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return toJalali(pick("year"), pick("month"), pick("day"))
}

/** `YYYY-MM-DD` (Gregorian) for an API payload. */
export function toIsoDate(j: JalaliDate): string {
  const g = toGregorian(j.jy, j.jm, j.jd)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`
}

export function fromIsoDate(iso: string): JalaliDate {
  const [gy, gm, gd] = iso.split("-").map(Number)
  return toJalali(gy, gm, gd)
}

export function compareJalali(a: JalaliDate, b: JalaliDate) {
  return a.jy - b.jy || a.jm - b.jm || a.jd - b.jd
}

export function isSameJalali(a: JalaliDate | null, b: JalaliDate) {
  if (!a) return false
  return a.jy === b.jy && a.jm === b.jm && a.jd === b.jd
}

/** e.g. «شنبه ۱۴ آذر ۱۴۰۵» */
export function formatJalaliLong(j: JalaliDate): string {
  return `${WEEKDAY_LABELS[jalaliWeekday(j)]} ${toPersianDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${toPersianDigits(j.jy)}`
}

/** e.g. «۱۴ آذر ۱۴۰۵» */
export function formatJalaliShort(j: JalaliDate): string {
  return `${toPersianDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${toPersianDigits(j.jy)}`
}

/** «۱۴:۰۰» from «14:00» */
export function formatTime(time: string): string {
  return toPersianDigits(time)
}
