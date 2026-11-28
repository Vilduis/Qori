import "server-only"

import { cache } from "react"

import { monthRange, shiftMonth } from "@/lib/finance/month"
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

export class DataError extends Error {}

function fail(what: string, message: string): never {
  console.error(`[qori] ${what}:`, message)
  throw new DataError(`No pudimos cargar ${what}.`)
}

/** Cuentas con su saldo actual, activas primero. */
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
    .eq("archived", false)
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
}

export async function getTransactions(
  filters: TransactionFilters
): Promise<Transaction[]> {
  const supabase = await createClient()
  const { from, to } = monthRange(filters.month)

  let query = supabase
    .from("transactions")
    .select("*")
    .gte("occurred_on", from)
    .lt("occurred_on", to)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1000)

  if (filters.kind) query = query.eq("kind", filters.kind)
  if (filters.accountId) {
    query = query.or(
      `account_id.eq.${filters.accountId},transfer_account_id.eq.${filters.accountId}`
    )
  }
  if (filters.categoryId) query = query.eq("category_id", filters.categoryId)
  if (filters.q) {
    // Escapa los comodines de LIKE y las comas/paréntesis de PostgREST.
    const term = filters.q.replace(/[%_\\]/g, "\\$&").replace(/[,()]/g, " ")
    query = query.ilike("note", `%${term}%`)
  }

  const { data, error } = await query
  if (error) fail("tus movimientos", error.message)
  return data
}

/** Registra los gastos recurrentes que ya vencieron. Silencioso si falla. */
export async function processRecurring() {
  const supabase = await createClient()
  const { error } = await supabase.rpc("process_my_recurring")
  if (error) console.error("[qori] process_my_recurring:", error.message)
}

export type CashflowMonth = {
  /** "YYYY-MM" */
  month: string
  income: number
  expense: number
  savings: number
}

/**
 * Ingresos, gastos y ahorro de `count` meses que terminan en `month`
 * (incluido). Los meses sin movimientos vienen en cero.
 */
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

/** Gasto y presupuesto por categoría de gasto en el mes. */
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
