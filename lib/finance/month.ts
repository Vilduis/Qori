const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/

export function todayLima(): string {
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

export function monthRange(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: `${shiftMonth(month, 1)}-01` }
}

const monthFmt = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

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

export function dayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number]
  return dayFmt.format(new Date(Date.UTC(y, m - 1, d)))
}

const shortFmt = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})

export function shortDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number]
  return shortFmt.format(new Date(Date.UTC(y, m - 1, d))).replace(".", "")
}

function parts(date: string) {
  return date.split("-").map(Number) as [number, number, number]
}

function iso(y: number, m0: number, d: number) {
  const dt = new Date(Date.UTC(y, m0, d))
  return dt.toISOString().slice(0, 10)
}

function daysInMonth(y: number, m0: number) {
  return new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate()
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = parts(date)
  return iso(y, m - 1, d + days)
}

function dayInMonth(y: number, m0: number, dom: number) {
  const yy = y + Math.floor(m0 / 12)
  const mm = ((m0 % 12) + 12) % 12
  return iso(yy, mm, Math.min(dom, daysInMonth(yy, mm)))
}

export function nextMonthlyDate(from: string, dom: number): string {
  const [y, m] = parts(from)
  return dayInMonth(y, m, dom)
}

export function firstMonthlyDate(start: string, dom: number): string {
  const [y, m] = parts(start)
  const candidate = dayInMonth(y, m - 1, dom)
  return candidate >= start ? candidate : nextMonthlyDate(start, dom)
}

export function nthMonthlyDate(start: string, dom: number, n: number): string {
  let d = firstMonthlyDate(start, dom)
  for (let i = 1; i < n; i++) d = nextMonthlyDate(d, dom)
  return d
}

export function countMonthlyDates(
  start: string,
  dom: number,
  until: string
): number {
  let n = 0
  for (
    let d = firstMonthlyDate(start, dom);
    d <= until && n < 1200;
    d = nextMonthlyDate(d, dom)
  ) {
    n++
  }
  return n
}

const withYearFmt = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

export function dateWithYear(date: string): string {
  const [y, m, d] = parts(date)
  return withYearFmt
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(".", "")
    .replace(/ de /g, " ")
}
