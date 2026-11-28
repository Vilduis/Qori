import "server-only"

import { cache } from "react"

import { monthRange, shiftMonth, todayLima } from "@/lib/finance/month"
import type {
  BudgetStatus,
  Tables,
  TransactionKind,
  Views,
} from "@/lib/supabase/database.types"
import { createClient } from "@/lib/supabase/server"

export type AccountWithBalance = Views<"account_balances">
export type Category = Tables<"categories">
export type Transaction = Tables<"transactions">
export type Recurring = Tables<"recurring_transactions">

export class DataError extends Error {}

function fail(what: string, message: string): never {
  console.error(`[qori] ${what}:`, message)
  throw new DataError(`No pudimos cargar ${what}.`)
}

export const getAccounts = cache(async (): Promise<AccountWithBalance[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("account_balances")
    .select("*")
    .order("archived")
    .order("name")
  if (error) fail("tus cuentas", error.message)
  return data
})

export const getCategories = cache(async (): Promise<Category[]> => {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("archived")
    .order("kind")
    .order("name")
  if (error) fail("tus categorías", error.message)
  return data
})

export type TransactionFilters = {
  month: string
  kind?: TransactionKind
  accountId?: string
  categoryId?: string
  q?: string
  until?: string
}

function filteredTransactions(
  supabase: Awaited<ReturnType<typeof createClient>>,
  f: Omit<TransactionFilters, "month" | "until">
) {
  let query = supabase.from("transactions").select("*")
  if (f.kind) query = query.eq("kind", f.kind)
  if (f.accountId) {
    query = query.or(
      `account_id.eq.${f.accountId},transfer_account_id.eq.${f.accountId}`
    )
  }
  if (f.categoryId) query = query.eq("category_id", f.categoryId)
  if (f.q) {
    const term = f.q.replace(/[%_\\]/g, "\\$&").replace(/[,()]/g, " ")
    query = query.ilike("note", `%${term}%`)
  }
  return query
}

export async function getTransactions(
  filters: TransactionFilters
): Promise<Transaction[]> {
  const { from, to } = monthRange(filters.month)
  const supabase = await createClient()
  let query = filteredTransactions(supabase, filters)
    .gte("occurred_on", from)
    .lt("occurred_on", to)
  if (filters.until) query = query.lte("occurred_on", filters.until)

  const { data, error } = await query
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1000)
  if (error) fail("tus movimientos", error.message)
  return data
}

export async function getScheduled(
  filters: Omit<TransactionFilters, "month" | "until"> = {}
): Promise<Transaction[]> {
  const supabase = await createClient()
  const { data, error } = await filteredTransactions(supabase, filters)
    .gt("occurred_on", todayLima())
    .order("occurred_on")
    .order("created_at")
    .limit(200)
  if (error) fail("tus movimientos programados", error.message)
  return data
}

export async function processRecurring() {
  const supabase = await createClient()
  const { error } = await supabase.rpc("process_my_recurring")
  if (error) console.error("[qori] process_my_recurring:", error.message)
}

export async function getRecurring(): Promise<Recurring[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("recurring_transactions")
    .select("*")
    .order("active", { ascending: false })
    .order("day_of_month")
    .order("created_at")
  if (error) fail("tus recurrentes", error.message)
  return data
}

export type CashflowMonth = {
  month: string
  income: number
  expense: number
  savings: number
}

export async function getCashflow(
  month: string,
  count: number
): Promise<CashflowMonth[]> {
  const first = shiftMonth(month, -(count - 1))
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("monthly_cashflow")
    .select("month, income, expense, savings")
    .gte("month", `${first}-01`)
    .lte("month", `${month}-01`)
  if (error) fail("tu flujo de caja", error.message)

  const byMonth = new Map(data.map((r) => [r.month.slice(0, 7), r]))
  return Array.from({ length: count }, (_, i) => {
    const m = shiftMonth(first, i)
    const r = byMonth.get(m)
    return {
      month: m,
      income: Number(r?.income ?? 0),
      expense: Number(r?.expense ?? 0),
      savings: Number(r?.savings ?? 0),
    }
  })
}

export type BudgetRow = {
  categoryId: string
  name: string
  icon: string
  budget: number | null
  spent: number
  remaining: number | null
  ratio: number | null
  status: BudgetStatus
}

export async function getBudgetStatus(month: string): Promise<BudgetRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("budget_status", {
    p_month: `${month}-01`,
  })
  if (error) fail("tus presupuestos", error.message)
  return data.map((r) => ({
    categoryId: r.category_id,
    name: r.name,
    icon: r.icon,
    budget: r.budget == null ? null : Number(r.budget),
    spent: Number(r.spent),
    remaining: r.remaining == null ? null : Number(r.remaining),
    ratio: r.ratio == null ? null : Number(r.ratio),
    status: r.status,
  }))
}
