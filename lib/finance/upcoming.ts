import type {
  AccountWithBalance,
  Category,
  Recurring,
  Transaction,
} from "@/lib/data/finance"
import type { TransactionKind } from "@/lib/supabase/database.types"

import { addDays } from "./month"
import { totalPayments, upcomingDates } from "./recurring"

export type UpcomingItem = {
  key: string
  date: string
  kind: TransactionKind
  amount: number
  title: string
  accountName: string
  categoryIcon: string | null
  source: "programado" | "recurrente"
  installment: string | null
}

export const UPCOMING_DAYS = 30

export function buildUpcoming({
  today,
  scheduled,
  recurring,
  accounts,
  categories,
  days = UPCOMING_DAYS,
}: {
  today: string
  scheduled: Transaction[]
  recurring: Recurring[]
  accounts: AccountWithBalance[]
  categories: Category[]
  days?: number
}): UpcomingItem[] {
  const until = addDays(today, days)
  const accountName = new Map(accounts.map((a) => [a.account_id, a.name]))
  const category = new Map(categories.map((c) => [c.id, c]))

  const items: UpcomingItem[] = []

  for (const t of scheduled) {
    if (t.occurred_on > until) continue
    const cat = t.category_id ? category.get(t.category_id) : undefined
    items.push({
      key: `t-${t.id}`,
      date: t.occurred_on,
      kind: t.kind,
      amount: Number(t.amount),
      title:
        t.note ||
        (t.kind === "transfer" ? "Transferencia" : cat?.name) ||
        "Movimiento",
      accountName: accountName.get(t.account_id) ?? "Cuenta",
      categoryIcon: cat?.icon ?? null,
      source: "programado",
      installment: null,
    })
  }

  for (const r of recurring) {
    const cat = category.get(r.category_id)
    const total = totalPayments(r)
    for (const { date, n } of upcomingDates(r, until)) {
      if (date <= today) continue
      items.push({
        key: `r-${r.id}-${date}`,
        date,
        kind: r.kind,
        amount: Number(r.amount),
        title: r.note || cat?.name || "Recurrente",
        accountName: accountName.get(r.account_id) ?? "Cuenta",
        categoryIcon: cat?.icon ?? null,
        source: "recurrente",
        installment:
          total != null ? `Cuota ${Math.min(n, total)} de ${total}` : null,
      })
    }
  }

  return items.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "es")
  )
}
