import type { Metadata } from "next"

import {
  CHART_MONTHS,
  DashboardView,
} from "@/components/dashboard/dashboard-view"
import { getSessionUser } from "@/lib/auth/session"
import {
  getAccounts,
  getBudgetStatus,
  getCashflow,
  getCategories,
  getRecurring,
  getScheduled,
  getTransactions,
  processRecurring,
} from "@/lib/data/finance"
import { currentMonth, parseMonth, todayLima } from "@/lib/finance/month"
import { buildUpcoming } from "@/lib/finance/upcoming"

export const metadata: Metadata = { title: "Panel" }

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; bienvenida?: string }>
}) {
  const [user, sp] = await Promise.all([getSessionUser(), searchParams])
  const month = parseMonth(sp.mes)

  await processRecurring()

  const today = todayLima()
  const isCurrent = month === currentMonth()
  const [
    accounts,
    categories,
    transactions,
    cashflow,
    budgets,
    scheduled,
    recurring,
  ] = await Promise.all([
    getAccounts(),
    getCategories(),
    getTransactions({ month, until: today }),
    getCashflow(month, CHART_MONTHS),
    getBudgetStatus(month),
    isCurrent ? getScheduled() : Promise.resolve([]),
    isCurrent ? getRecurring() : Promise.resolve([]),
  ])

  const upcoming = isCurrent
    ? buildUpcoming({ today, scheduled, recurring, accounts, categories })
    : null

  return (
    <DashboardView
      userName={user?.name}
      month={month}
      welcome={sp.bienvenida}
      accounts={accounts}
      categories={categories}
      transactions={transactions}
      cashflow={cashflow}
      budgets={budgets}
      upcoming={upcoming}
    />
  )
}
