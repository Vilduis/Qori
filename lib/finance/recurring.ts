import { countMonthlyDates, firstMonthlyDate, nextMonthlyDate } from "./month"

export type RecurringSchedule = {
  day_of_month: number
  starts_on: string
  ends_on: string | null
  next_run_on: string | null
  last_run_on: string | null
  active: boolean
}

export function isEnded(r: RecurringSchedule): boolean {
  return Boolean(r.ends_on && (!r.next_run_on || r.next_run_on > r.ends_on))
}

export function totalPayments(r: RecurringSchedule): number | null {
  return r.ends_on
    ? countMonthlyDates(r.starts_on, r.day_of_month, r.ends_on)
    : null
}

export function paidPayments(r: RecurringSchedule): number {
  return r.last_run_on
    ? countMonthlyDates(r.starts_on, r.day_of_month, r.last_run_on)
    : 0
}

export function upcomingDates(
  r: RecurringSchedule,
  until: string
): { date: string; n: number }[] {
  if (!r.active || isEnded(r)) return []
  let date = r.next_run_on ?? firstMonthlyDate(r.starts_on, r.day_of_month)
  let n = paidPayments(r) + 1
  const out: { date: string; n: number }[] = []
  while (
    date <= until &&
    (!r.ends_on || date <= r.ends_on) &&
    out.length < 24
  ) {
    out.push({ date, n })
    date = nextMonthlyDate(date, r.day_of_month)
    n++
  }
  return out
}
