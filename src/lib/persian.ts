const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"]

/** Converts ASCII digits inside a string to Persian digits. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)])
}

/** Converts Persian/Arabic digits inside a string to ASCII digits. */
export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
}

/** Normalizes user-typed mobile numbers to the 09XXXXXXXXX shape. */
export function normalizePhone(value: string): string {
  return toEnglishDigits(value).replace(/[^\d]/g, "")
}

/** Formats 09XXXXXXXXX for display as ۰۹۱۲ ۳۴۵ ۶۷۸۹. */
export function formatPhoneForDisplay(value: string): string {
  const digits = normalizePhone(value)
  if (digits.length !== 11) return toPersianDigits(digits)
  return toPersianDigits(`${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`)
}
