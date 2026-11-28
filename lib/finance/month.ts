/** Utilidades de meses "YYYY-MM" en la zona de Lima. */

const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/

export function todayLima(): string {
  // en-CA da YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}

export function currentMonth(): string {
  return todayLima().slice(0, 7)
}

export function parseMonth(value: string | undefined | null): string {
  return value && MONTH_RE.test(value) ? value : currentMonth()
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number) as [number, number]
  const d = new Date(Date.UTC(y, m - 1 + delta, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

/** Primer día del mes y primer día del mes siguiente (rango semiabierto). */
export function monthRange(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: `${shiftMonth(month, 1)}-01` }
}

const monthFmt = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/** "noviembre de 2026" */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number]
  return monthFmt.format(new Date(Date.UTC(y, m - 1, 1)))
}

const dayFmt = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})

/** "lunes, 24 de noviembre" */
export function dayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number]
  return dayFmt.format(new Date(Date.UTC(y, m - 1, d)))
}

const shortFmt = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})

/** "24 nov" */
export function shortDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number]
  return shortFmt.format(new Date(Date.UTC(y, m - 1, d))).replace(".", "")
}
