import type { Metadata } from "next"

import { CHART_MONTHS, DashboardView } from "@/components/dashboard/dashboard-view"
import { getSessionUser } from "@/lib/auth/session"
import {
  getAccounts,
  getBudgetStatus,
  getCashflow,
  getCategories,
  getTransactions,
  processRecurring,
} from "@/lib/data/finance"
import { parseMonth } from "@/lib/finance/month"

export const metadata: Metadata = { title: "Panel" }

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; bienvenida?: string }>
}) {
  const [user, sp] = await Promise.all([getSessionUser(), searchParams])
  const month = parseMonth(sp.mes)

  await processRecurring()

  const [accounts, categories, transactions, cashflow, budgets] =
    await Promise.all([
      getAccounts(),
      getCategories(),
      getTransactions({ month }),
      getCashflow(month, CHART_MONTHS),
      getBudgetStatus(month),
    ])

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
    />
  )
}
