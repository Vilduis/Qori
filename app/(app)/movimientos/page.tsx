import type { Metadata } from "next"
import Link from "next/link"

import { MonthNav } from "@/components/app/month-nav"
import { PageHeader, Panel } from "@/components/app/page-header"
import {
  NewTransactionButton,
  TransactionFilters,
  TransactionTable,
} from "@/components/finance/transactions-view"
import {
  getAccounts,
  getCategories,
  getScheduled,
  getTransactions,
  processRecurring,
} from "@/lib/data/finance"
import { toTransactionItems, transactionOptions } from "@/lib/finance/items"
import {
  currentMonth,
  monthLabel,
  parseMonth,
  todayLima,
} from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
import type { TransactionKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Movimientos" }

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const kindParam: Record<string, TransactionKind> = {
  gasto: "expense",
  ingreso: "income",
  transferencia: "transfer",
}

type SearchParams = {
  mes?: string
  tipo?: string
  cuenta?: string
  categoria?: string
  q?: string
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const month = parseMonth(sp.mes)
  const accountId = sp.cuenta && UUID_RE.test(sp.cuenta) ? sp.cuenta : undefined
  const categoryId =
    sp.categoria && UUID_RE.test(sp.categoria) ? sp.categoria : undefined
  const kind = sp.tipo ? kindParam[sp.tipo] : undefined
  const q = sp.q?.trim().slice(0, 60) || undefined

  await processRecurring()

  const isCurrent = month === currentMonth()
  const today = todayLima()
  const [accounts, categories, transactions, scheduled] = await Promise.all([
    getAccounts(),
    getCategories(),
    getTransactions({ month, kind, accountId, categoryId, q, until: today }),
    isCurrent
      ? getScheduled({ kind, accountId, categoryId, q })
      : Promise.resolve([]),
  ])

  const options = transactionOptions(accounts, categories)
  const items = toTransactionItems(transactions, accounts, categories)
  const upcoming = toTransactionItems(scheduled, accounts, categories)
  const toPay = upcoming
    .filter((t) => t.kind === "expense")
    .reduce((s, t) => s + t.amount, 0)
  const toCollect = upcoming
    .filter((t) => t.kind === "income")
    .reduce((s, t) => s + t.amount, 0)

  const income = items
    .filter((t) => t.kind === "income")
    .reduce((s, t) => s + t.amount, 0)
  const expense = items
    .filter((t) => t.kind === "expense")
    .reduce((s, t) => s + t.amount, 0)
  const net = income - expense

  const filtered = Boolean(kind || accountId || categoryId || q)

  function monthHref(m: string) {
    const p = new URLSearchParams()
    if (m !== currentMonth()) p.set("mes", m)
    if (sp.tipo) p.set("tipo", sp.tipo)
    if (accountId) p.set("cuenta", accountId)
    if (categoryId) p.set("categoria", categoryId)
    if (q) p.set("q", q)
    const s = p.toString()
    return s ? `/movimientos?${s}` : "/movimientos"
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Movimientos">
        <NewTransactionButton options={options} defaultAccountId={accountId} />
      </PageHeader>

      <Panel aria-labelledby="mes-actual">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
          <MonthNav month={month} hrefFor={monthHref} headingId="mes-actual" />

          <dl className="grid grid-cols-3 gap-x-8 gap-y-1 sm:flex sm:gap-10">
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Ingresos
              </dt>
              <dd className="mt-1 font-semibold text-income tabular-nums">
                +{formatPEN(income)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Gastos
              </dt>
              <dd className="mt-1 font-semibold tabular-nums">
                −{formatPEN(expense)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Balance
              </dt>
              <dd
                className={cn(
                  "mt-1 font-semibold tabular-nums",
                  net < 0 && "text-expense"
                )}
              >
                {net < 0 ? "−" : ""}
                {formatPEN(Math.abs(net))}
              </dd>
            </div>
          </dl>
        </div>
        {filtered ? (
          <p className="mt-4 text-[0.8125rem] text-muted-foreground">
            Totales de los movimientos filtrados.
          </p>
        ) : null}
      </Panel>

      {upcoming.length ? (
        <Panel aria-labelledby="proximos">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="proximos" className="text-base font-semibold">
              Próximos
            </h2>
            <p className="text-[0.8125rem] text-muted-foreground tabular-nums">
              {toPay > 0 ? `${formatPEN(toPay)} por pagar` : ""}
              {toPay > 0 && toCollect > 0 ? " · " : ""}
              {toCollect > 0 ? `${formatPEN(toCollect)} por cobrar` : ""}
            </p>
          </div>
          <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
            Movimientos con fecha futura. No afectan tu saldo ni tus
            presupuestos hasta que llegue su día.
          </p>
          <div className="mt-4">
            <TransactionTable
              items={upcoming}
              options={options}
              caption="Movimientos programados"
            />
          </div>
        </Panel>
      ) : null}

      <Panel aria-label="Lista de movimientos">
        <TransactionFilters
          accounts={accounts
            .filter((a) => !a.archived || a.account_id === accountId)
            .map((a) => ({ id: a.account_id, name: a.name }))}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            kind: c.kind,
          }))}
        />

        <div className="mt-6">
          {items.length ? (
            <TransactionTable
              items={items}
              options={options}
              caption={`Movimientos de ${monthLabel(month)}`}
            />
          ) : (
            <div className="grid justify-items-start gap-4 py-10">
              <div>
                <p className="font-semibold">
                  {filtered
                    ? "Ningún movimiento coincide con estos filtros"
                    : `Aún no hay movimientos en ${monthLabel(month)}`}
                </p>
                <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
                  {filtered
                    ? "Prueba con otro tipo, cuenta o categoría, o borra la búsqueda."
                    : "Registra tu primer gasto o ingreso del mes; toma unos segundos."}
                </p>
              </div>
              {filtered ? (
                <Link
                  href={
                    isCurrent ? "/movimientos" : `/movimientos?mes=${month}`
                  }
                  className="rounded-lg text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Quitar filtros
                </Link>
              ) : (
                <NewTransactionButton
                  options={options}
                  label="Registrar movimiento"
                  variant="outline"
                />
              )}
            </div>
          )}
        </div>
      </Panel>
    </div>
  )
}
