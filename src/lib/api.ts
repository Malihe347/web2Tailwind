export type BookingService = { id: string; name: string }

export type AvailabilitySlot = {
  time: string
  available: boolean
  reason: "booked" | "past" | null
}

export type Availability = {
  date: string
  closed: boolean
  slots: AvailabilitySlot[]
}

export type Booking = {
  id: string
  reference: string
  customerName: string
  phoneNumber: string
  services: BookingService[]
  appointmentDate: string
  appointmentTime: string
  notes: string | null
  status: "pending" | "confirmed" | "cancelled"
  createdAt: string
}

export type BookingPayload = {
  customer_name: string
  phone_number: string
  selected_services: string[]
  appointment_date: string
  appointment_time: string
  customer_notes?: string
}

type ApiErrorInit = {
  code?: string
  status?: number
  alternatives?: string[]
  fields?: Record<string, string>
}

export class ApiError extends Error {
  code: string
  status: number
  alternatives: string[]
  fields?: Record<string, string>

  constructor(message: string, init: ApiErrorInit = {}) {
    super(message)
    this.name = "ApiError"
    this.code = init.code ?? "unknown"
    this.status = init.status ?? 0
    this.alternatives = init.alternatives ?? []
    this.fields = init.fields
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    })
  } catch {
    throw new ApiError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", { code: "network" })
  }

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>

  if (!response.ok) {
    throw new ApiError(
      typeof data.message === "string" ? data.message : "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
      {
        code: typeof data.error === "string" ? data.error : "unknown",
        status: response.status,
        alternatives: Array.isArray(data.alternatives) ? (data.alternatives as string[]) : [],
        fields:
          data.fields && typeof data.fields === "object"
            ? (data.fields as Record<string, string>)
            : undefined,
      }
    )
  }

  return data as T
}

export function getAvailability(date: string) {
  return request<Availability>(`/api/availability?date=${encodeURIComponent(date)}`)
}

export function createBooking(payload: BookingPayload) {
  return request<{ booking: Booking }>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export function subscribeToNewsletter(email: string) {
  return request<{ ok: boolean; already?: boolean }>("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  })
}
