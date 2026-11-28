import Link from "next/link"
import {
  ArrowRight,
  CircleAlert,
  Landmark,
  ReceiptText,
  Target,
  TriangleAlert,
} from "lucide-react"

import { MonthNav } from "@/components/app/month-nav"
import { PageHeader, Panel } from "@/components/app/page-header"
import { FormAlert } from "@/components/auth/form-parts"
import { CashflowChart } from "@/components/dashboard/cashflow-chart"
import { UpcomingPanel } from "@/components/dashboard/upcoming-panel"
import {
  CategoryBreakdown,
  sortBudgetRows,
} from "@/components/dashboard/category-breakdown"
import { AccountIcon } from "@/components/finance/account-icon"
import {
  NewTransactionButton,
  TransactionList,
} from "@/components/finance/transactions-view"
import type {
  AccountWithBalance,
  BudgetRow,
  CashflowMonth,
  Category,
  Transaction,
} from "@/lib/data/finance"
import { toTransactionItems, transactionOptions } from "@/lib/finance/items"
import type { UpcomingItem } from "@/lib/finance/upcoming"
import { accountTypeLabel } from "@/lib/finance/labels"
import { currentMonth, monthLabel, shiftMonth } from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

export const CHART_MONTHS = 6
const RECENT = 6

const percent = new Intl.NumberFormat("es-PE", {
  style: "percent",
  maximumFractionDigits: 0,
})

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("es-PE", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "America/Lima",
    }).format(new Date())
  )
  if (hour < 12) return "Buenos días"
  if (hour < 19) return "Buenas tardes"
  return "Buenas noches"
}

function comparison(now: number, before: number, prevMonth: string) {
  const name = monthLabel(prevMonth).split(" ")[0]
  if (before <= 0) return now > 0 ? `Sin datos de ${name} para comparar` : null
  const change = (now - before) / before
  if (Math.abs(change) < 0.005) return `Igual que en ${name}`
  return `${percent.format(Math.abs(change))} ${change > 0 ? "más" : "menos"} que en ${name}`
}

function Stat({
  label,
  value,
  note,
  tone,
}: {
  label: string
  value: string
  note?: string | null
  tone?: "income" | "expense"
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-muted/55 px-5 py-4 dark:bg-muted/40">
      <dt className="text-[0.8125rem] font-medium text-muted-foreground">
        {label}
      </dt>
      <dd
        className={cn(
          "mt-1.5 truncate text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] tabular-nums",
          tone === "income" && "text-income",
          tone === "expense" && "text-expense"
        )}
      >
        {value}
      </dd>
      {note ? (
        <dd className="mt-1 text-[0.8125rem] text-muted-foreground">{note}</dd>
      ) : null}
    </div>
  )
}

function PanelTitle({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string
  title: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-md text-[0.8125rem] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {linkLabel}
          <ArrowRight
            className="size-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  )
}

const steps = [
  {
    icon: Landmark,
    title: "Tus cuentas",
    text: "Efectivo, banco, tarjetas y Yape, con su saldo inicial.",
    href: "/cuentas",
  },
  {
    icon: ReceiptText,
    title: "Tus movimientos",
    text: "Ingresos y gastos por categoría, en segundos.",
    href: "/movimientos",
  },
  {
    icon: Target,
    title: "Tus presupuestos",
    text: "Un límite mensual por categoría y avisos al acercarte.",
    href: "/categorias",
  },
] as const

function EmptyBreakdown({ monthName }: { monthName: string }) {
  return (
    <div>
      <ul aria-hidden="true" className="grid gap-5">
        {[0.72, 0.5, 0.34].map((w) => (
          <li key={w} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
            <span className="size-9 rounded-lg bg-muted" />
            <span className="grid content-center gap-2">
              <span className="flex justify-between gap-3">
                <span
                  className="h-2.5 rounded-full bg-muted"
                  style={{ width: `${w * 60}%` }}
                />
                <span className="h-2.5 w-14 rounded-full bg-muted" />
              </span>
              <span className="h-1.5 rounded-full bg-muted" />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-[0.9375rem] text-muted-foreground">
        Sin gastos en {monthName}. Cuando registres uno, verás aquí en qué se va
        tu plata y cómo vas con tus presupuestos.
      </p>
    </div>
  )
}

export function DashboardView({
  userName,
  month,
  welcome,
  accounts,
  categories,
  transactions,
  cashflow,
  budgets,
  upcoming,
}: {
  userName?: string | null
  month: string
  welcome?: string
  accounts: AccountWithBalance[]
  categories: Category[]
  transactions: Transaction[]
  cashflow: CashflowMonth[]
  budgets: BudgetRow[]
  upcoming: UpcomingItem[] | null
}) {
  const prevMonth = shiftMonth(month, -1)
  const options = transactionOptions(accounts, categories)
  const recent = toTransactionItems(
    transactions.slice(0, RECENT),
    accounts,
    categories
  )

  const active = accounts.filter((a) => !a.archived)
  const balance = active.reduce((s, a) => s + Number(a.balance), 0)

  const now = cashflow.at(-1)!
  const before = cashflow.at(-2)!
  const savingsRate = now.income > 0 ? now.savings / now.income : null

  const categoryRows = sortBudgetRows(budgets)
  const alerts = categoryRows.filter(
    (r) => r.status === "superado" || r.status === "cerca"
  )

  const hasHistory = cashflow.some((c) => c.income > 0 || c.expense > 0)
  const isCurrent = month === currentMonth()
  const monthName = monthLabel(month).split(" ")[0]
  const hrefFor = (m: string) => (m === currentMonth() ? "/" : `/?mes=${m}`)
  const movementsHref = isCurrent ? "/movimientos" : `/movimientos?mes=${month}`
  const expensesHref = `${movementsHref}${isCurrent ? "?" : "&"}tipo=gasto`

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Panel">
        <NewTransactionButton options={options} />
      </PageHeader>

      <Panel aria-labelledby="resumen-mes">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <p className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
              {greeting()}
              {userName ? `, ${userName}` : ""}
            </p>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">
              {isCurrent
                ? "Así van tus finanzas este mes."
                : `Así cerraron tus finanzas en ${monthName}.`}
            </p>
          </div>
          <MonthNav month={month} hrefFor={hrefFor} headingId="resumen-mes" />
        </div>

        {welcome === "contrasena" ? (
          <div className="mt-5 max-w-xl">
            <FormAlert tone="success">
              Listo: tu contraseña nueva ya está activa.
            </FormAlert>
          </div>
        ) : null}

        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            label="Saldo actual"
            value={formatPEN(balance)}
            tone={balance < 0 ? "expense" : undefined}
            note={`Hoy, en ${active.length} ${active.length === 1 ? "cuenta" : "cuentas"}`}
          />
          <Stat
            label={`Ingresos de ${monthName}`}
            value={formatPEN(now.income)}
            note={comparison(now.income, before.income, prevMonth)}
          />
          <Stat
            label={`Gastos de ${monthName}`}
            value={formatPEN(now.expense)}
            note={comparison(now.expense, before.expense, prevMonth)}
          />
          <Stat
            label="Ahorro del mes"
            value={formatPEN(now.savings)}
            tone={
              now.savings < 0
                ? "expense"
                : now.savings > 0
                  ? "income"
                  : undefined
            }
            note={
              savingsRate == null
                ? now.expense > 0
                  ? "Aún no registras ingresos este mes"
                  : null
                : now.savings < 0
                  ? "Gastaste más de lo que ganaste"
                  : `Guardas el ${percent.format(savingsRate)} de lo que ganas`
            }
          />
        </dl>
      </Panel>

      {alerts.length ? (
        <section
          aria-label="Avisos de presupuesto"
          className="grid gap-2 rounded-[28px] bg-card px-6 py-5 shadow-panel sm:px-8"
        >
          {alerts.map((a) => {
            const over = a.status === "superado"
            const Icon = over ? CircleAlert : TriangleAlert
            return (
              <p
                key={a.categoryId}
                className="flex items-start gap-3 text-[0.9375rem]"
              >
                <Icon
                  className={cn(
                    "mt-0.5 size-[18px] shrink-0",
                    over ? "text-expense" : "text-warning-text"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  <span className="font-semibold">{a.name}</span>
                  {over
                    ? ` superó su presupuesto: llevas ${formatPEN(a.spent)} de ${formatPEN(a.budget!)}.`
                    : (a.remaining ?? 0) <= 0
                      ? ` llegó al límite de su presupuesto (${formatPEN(a.budget!)}).`
                      : ` va en ${percent.format(a.ratio ?? 0)} de su presupuesto; quedan ${formatPEN(a.remaining ?? 0)}.`}
                </span>
              </p>
            )
          })}
        </section>
      ) : null}

      {hasHistory ? null : (
        <section
          aria-labelledby="empezar"
          className="rounded-[28px] bg-card px-6 py-5 shadow-panel sm:px-8"
        >
          <h2 id="empezar" className="text-[0.9375rem] font-semibold">
            Empieza en tres pasos
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text, href }, i) => (
              <li key={title}>
                <Link
                  href={href}
                  className="flex h-full items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold-soft text-gold-ink dark:text-gold">
                    <Icon className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] font-medium">
                      <span className="sr-only">Paso {i + 1}: </span>
                      {title}
                    </span>
                    <span className="block text-[0.8125rem] text-muted-foreground">
                      {text}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel aria-labelledby="flujo">
          <PanelTitle id="flujo" title="Flujo de caja" />
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">
            Ingresos frente a gastos de los últimos {CHART_MONTHS} meses
          </p>
          <div className="mt-5">
            <CashflowChart data={cashflow} selected={month} />
          </div>
        </Panel>

        <Panel aria-labelledby="por-categoria">
          <PanelTitle
            id="por-categoria"
            title="Gastos por categoría"
            href={expensesHref}
            linkLabel="Ver gastos"
          />
          <div className="mt-5">
            {categoryRows.length ? (
              <CategoryBreakdown rows={categoryRows} />
            ) : (
              <EmptyBreakdown monthName={monthName} />
            )}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel aria-labelledby="recientes">
          <PanelTitle
            id="recientes"
            title="Últimos movimientos"
            href={movementsHref}
            linkLabel="Ver todos"
          />
          <div className="mt-4">
            {recent.length ? (
              <TransactionList items={recent} options={options} />
            ) : (
              <div className="grid justify-items-start gap-4 py-6">
                <p className="text-[0.9375rem] text-muted-foreground">
                  Aún no hay movimientos en {monthName}.
                </p>
                <NewTransactionButton
                  options={options}
                  label="Registrar movimiento"
                  variant="outline"
                />
              </div>
            )}
          </div>
        </Panel>

        <div className="grid min-w-0 content-start gap-3">
          {upcoming ? <UpcomingPanel items={upcoming} /> : null}
          <Panel aria-labelledby="mis-cuentas">
            <PanelTitle
              id="mis-cuentas"
              title="Cuentas"
              href="/cuentas"
              linkLabel="Administrar"
            />
            {active.length ? (
              <ul className="mt-3 divide-y">
                {active.map((a) => {
                  const value = Number(a.balance)
                  return (
                    <li key={a.account_id}>
                      <Link
                        href={`/movimientos?cuenta=${a.account_id}`}
                        className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <AccountIcon
                          type={a.type}
                          className="size-9 rounded-lg"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.9375rem] font-medium">
                            {a.name}
                          </span>
                          <span className="block text-[0.8125rem] text-muted-foreground">
                            {accountTypeLabel(a.type)}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 text-[0.9375rem] font-semibold tabular-nums",
                            value < 0 && "text-expense"
                          )}
                        >
                          {formatPEN(value)}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[0.9375rem] text-muted-foreground">
                Aún no tienes cuentas activas.{" "}
                <Link
                  href="/cuentas"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Crea la primera
                </Link>
                .
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
