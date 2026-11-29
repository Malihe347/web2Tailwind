import { createServer } from "node:http"
import { mkdirSync } from "node:fs"
import { dirname } from "node:path"
import { randomUUID } from "node:crypto"
import { DatabaseSync } from "node:sqlite"

const PORT = Number(process.env.PORT ?? 4000)
const DB_PATH = process.env.DB_PATH ?? "/data/bella.db"
const TIME_ZONE = "Asia/Tehran"

const SERVICES = [
  { id: "haircut", name: "کوتاهی مو" },
  { id: "blowout", name: "براشینگ و استایل مو" },
  { id: "updo", name: "شینیون" },
  { id: "nails", name: "خدمات ناخن" },
  { id: "lashes", name: "خدمات مژه" },
  { id: "makeup", name: "میکاپ" },
]
const SERVICE_BY_ID = new Map(SERVICES.map((service) => [service.id, service]))

// Salon opening hours: hourly slots, Friday is closed.
const SLOTS = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"]

mkdirSync(dirname(DB_PATH), { recursive: true })
const db = new DatabaseSync(DB_PATH)
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    reference TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    selected_services TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    appointment_time TEXT NOT NULL,
    customer_notes TEXT,
    booking_status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot_unique
    ON bookings (appointment_date, appointment_time)
    WHERE booking_status != 'cancelled';
  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );
`)

const insertBooking = db.prepare(`
  INSERT INTO bookings (
    id, reference, customer_name, phone_number, selected_services,
    appointment_date, appointment_time, customer_notes, booking_status, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
`)
const selectTakenTimes = db.prepare(
  "SELECT appointment_time FROM bookings WHERE appointment_date = ? AND booking_status != 'cancelled'"
)
const insertSubscriber = db.prepare(
  "INSERT OR IGNORE INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)"
)

/* ------------------------------- helpers -------------------------------- */

function json(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  })
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ""
    req.on("data", (chunk) => {
      raw += chunk
      if (raw.length > 64 * 1024) {
        reject(new Error("payload_too_large"))
        req.destroy()
      }
    })
    req.on("end", () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error("invalid_json"))
      }
    })
    req.on("error", reject)
  })
}

function tehranNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date())
  const pick = (type) => parts.find((part) => part.type === type)?.value ?? "00"
  const hour = pick("hour") === "24" ? "00" : pick("hour")
  return { date: `${pick("year")}-${pick("month")}-${pick("day")}`, time: `${hour}:${pick("minute")}` }
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false
  const [y, m, d] = value.split("-").map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

function isFriday(value) {
  const [y, m, d] = value.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 5
}

function normalizePhone(value) {
  const persian = "۰۱۲۳۴۵۶۷۸۹"
  const arabic = "٠١٢٣٤٥٦٧٨٩"
  return String(value ?? "")
    .replace(/[۰-۹]/g, (digit) => String(persian.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(arabic.indexOf(digit)))
    .replace(/[^\d]/g, "")
}

function availabilityFor(date) {
  const now = tehranNow()
  if (isFriday(date)) return { date, closed: true, slots: [] }

  const taken = new Set(selectTakenTimes.all(date).map((row) => row.appointment_time))
  const slots = SLOTS.map((time) => {
    const isPast = date < now.date || (date === now.date && time <= now.time)
    const isBooked = taken.has(time)
    return {
      time,
      available: !isPast && !isBooked,
      reason: isBooked ? "booked" : isPast ? "past" : null,
    }
  })
  return { date, closed: false, slots }
}

function serializeBooking(row) {
  return {
    id: row.id,
    reference: row.reference,
    customerName: row.customer_name,
    phoneNumber: row.phone_number,
    services: JSON.parse(row.selected_services),
    appointmentDate: row.appointment_date,
    appointmentTime: row.appointment_time,
    notes: row.customer_notes,
    status: row.booking_status,
    createdAt: row.created_at,
  }
}

function validateBooking(input) {
  const errors = {}
  const name = String(input.customer_name ?? "").trim()
  const phone = normalizePhone(input.phone_number)
  const serviceIds = Array.isArray(input.selected_services) ? input.selected_services : []
  const date = String(input.appointment_date ?? "")
  const time = String(input.appointment_time ?? "")
  const notes = String(input.customer_notes ?? "").trim()

  if (name.length < 2 || name.length > 80) errors.customer_name = "نام و نام خانوادگی را کامل وارد کنید."
  if (!/^09\d{9}$/.test(phone)) errors.phone_number = "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."

  const services = serviceIds.map((id) => SERVICE_BY_ID.get(String(id))).filter(Boolean)
  if (!services.length) errors.selected_services = "حداقل یک خدمت را انتخاب کنید."

  if (!isValidDate(date)) {
    errors.appointment_date = "تاریخ انتخاب‌شده معتبر نیست."
  } else {
    const now = tehranNow()
    if (date < now.date) errors.appointment_date = "امکان رزرو در تاریخ گذشته وجود ندارد."
    else if (isFriday(date)) errors.appointment_date = "سالن در روزهای جمعه تعطیل است."
  }

  if (!SLOTS.includes(time)) {
    errors.appointment_time = "ساعت انتخاب‌شده معتبر نیست."
  } else if (!errors.appointment_date) {
    const now = tehranNow()
    if (date === now.date && time <= now.time) errors.appointment_time = "این ساعت امروز گذشته است."
  }

  if (notes.length > 600) errors.customer_notes = "توضیحات حداکثر می‌تواند ۶۰۰ نویسه باشد."

  return {
    errors,
    values: { name, phone, services, date, time, notes: notes || null },
  }
}

/* -------------------------------- routes -------------------------------- */

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost")
  const { pathname } = url

  try {
    if (pathname === "/api/health") {
      return json(res, 200, { ok: true })
    }

    if (pathname === "/api/services" && req.method === "GET") {
      return json(res, 200, { services: SERVICES })
    }

    if (pathname === "/api/availability" && req.method === "GET") {
      const date = url.searchParams.get("date") ?? ""
      if (!isValidDate(date)) {
        return json(res, 400, { error: "invalid_date", message: "تاریخ نامعتبر است." })
      }
      return json(res, 200, availabilityFor(date))
    }

    if (pathname === "/api/bookings" && req.method === "POST") {
      const body = await readJsonBody(req)
      const { errors, values } = validateBooking(body)

      if (Object.keys(errors).length > 0) {
        return json(res, 422, { error: "validation_failed", message: "اطلاعات وارد شده کامل نیست.", fields: errors })
      }

      const availability = availabilityFor(values.date)
      const slot = availability.slots.find((item) => item.time === values.time)
      if (!slot || !slot.available) {
        const alternatives = availability.slots
          .filter((item) => item.available)
          .slice(0, 3)
          .map((item) => item.time)
        return json(res, 409, {
          error: "slot_taken",
          message:
            slot?.reason === "booked"
              ? "این ساعت قبلاً رزرو شده است. لطفاً ساعت دیگری انتخاب کنید."
              : "امکان رزرو در این ساعت وجود ندارد. لطفاً ساعت دیگری انتخاب کنید.",
          alternatives,
        })
      }

      const now = new Date()
      const reference = `BLA-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
      const id = randomUUID()

      try {
        insertBooking.run(
          id,
          reference,
          values.name,
          values.phone,
          JSON.stringify(values.services),
          values.date,
          values.time,
          values.notes,
          now.toISOString()
        )
      } catch (error) {
        if (String(error?.message ?? "").includes("UNIQUE")) {
          const alternatives = availabilityFor(values.date)
            .slots.filter((item) => item.available && item.time !== values.time)
            .slice(0, 3)
            .map((item) => item.time)
          return json(res, 409, {
            error: "slot_taken",
            message: "این ساعت همین لحظه توسط شخص دیگری رزرو شد. لطفاً ساعت دیگری انتخاب کنید.",
            alternatives,
          })
        }
        throw error
      }

      return json(res, 201, {
        booking: serializeBooking({
          id,
          reference,
          customer_name: values.name,
          phone_number: values.phone,
          selected_services: JSON.stringify(values.services),
          appointment_date: values.date,
          appointment_time: values.time,
          customer_notes: values.notes,
          booking_status: "pending",
          created_at: now.toISOString(),
        }),
      })
    }

    if (pathname === "/api/newsletter" && req.method === "POST") {
      const body = await readJsonBody(req)
      const email = String(body.email ?? "").trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
        return json(res, 422, { error: "invalid_email", message: "ایمیل وارد شده معتبر نیست." })
      }
      const result = insertSubscriber.run(randomUUID(), email, new Date().toISOString())
      return json(res, 200, { ok: true, already: result.changes === 0 })
    }

    return json(res, 404, { error: "not_found", message: "مسیر مورد نظر یافت نشد." })
  } catch (error) {
    if (String(error?.message) === "invalid_json" || String(error?.message) === "payload_too_large") {
      return json(res, 400, { error: "invalid_body", message: "درخواست نامعتبر است." })
    }
    console.error("api error", error)
    return json(res, 500, { error: "server_error", message: "خطای سرور. لطفاً دوباره تلاش کنید." })
  }
})

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Bella booking API listening on http://0.0.0.0:${PORT}`)
})
