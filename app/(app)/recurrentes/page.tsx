import type { Metadata } from "next"

import { PageHeader, Panel } from "@/components/app/page-header"
import {
  NewRecurringButton,
  RecurringList,
  type RecurringItem,
} from "@/components/finance/recurring-view"
import {
  getAccounts,
  getCategories,
  getRecurring,
  processRecurring,
} from "@/lib/data/finance"
import { transactionOptions } from "@/lib/finance/items"
import { isEnded } from "@/lib/finance/recurring"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Recurrentes" }

export default async function RecurringPage() {
  await processRecurring()

  const [accounts, categories, recurring] = await Promise.all([
    getAccounts(),
    getCategories(),
    getRecurring(),
  ])

  const options = transactionOptions(accounts, categories)
  const accountName = new Map(accounts.map((a) => [a.account_id, a.name]))
  const categoryBy = new Map(categories.map((c) => [c.id, c]))

  const items: RecurringItem[] = recurring.map((r) => {
    const cat = categoryBy.get(r.category_id)
    return {
      id: r.id,
      kind: r.kind,
      amount: Number(r.amount),
      account_id: r.account_id,
      category_id: r.category_id,
      day_of_month: r.day_of_month,
      starts_on: r.starts_on,
      note: r.note,
      active: r.active,
      next_run_on: r.next_run_on,
      last_run_on: r.last_run_on,
      ends_on: r.ends_on,
      categoryName: cat?.name ?? "Categoría",
      categoryIcon: cat?.icon ?? null,
      categoryArchived: cat?.archived ?? false,
      accountName: accountName.get(r.account_id) ?? "Cuenta",
    }
  })

  const ended = items.filter((r) => isEnded(r))
  const active = items.filter((r) => r.active && !isEnded(r))
  const paused = items.filter((r) => !r.active && !isEnded(r))
  const fixedExpense = active
    .filter((r) => r.kind === "expense")
    .reduce((s, r) => s + r.amount, 0)
  const fixedIncome = active
    .filter((r) => r.kind === "income")
    .reduce((s, r) => s + r.amount, 0)
  const net = fixedIncome - fixedExpense

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Recurrentes">
        <NewRecurringButton options={options} />
      </PageHeader>

      {active.length ? (
        <Panel aria-labelledby="resumen-recurrentes">
          <h2 id="resumen-recurrentes" className="sr-only">
            Resumen mensual
          </h2>
          <dl className="grid gap-6 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Gastos fijos al mes
              </dt>
              <dd className="mt-2 text-[2.5rem] leading-none font-semibold tracking-[-0.035em] tabular-nums">
                {formatPEN(fixedExpense)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Ingresos fijos
              </dt>
              <dd className="mt-1.5 text-lg font-semibold text-income tabular-nums">
                {formatPEN(fixedIncome)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Te queda libre
              </dt>
              <dd
                className={cn(
                  "mt-1.5 text-lg font-semibold tabular-nums",
                  net < 0 && "text-expense"
                )}
              >
                {formatPEN(net)}
              </dd>
            </div>
          </dl>
        </Panel>
      ) : null}

      <Panel aria-labelledby="lista-recurrentes">
        <h2 id="lista-recurrentes" className="text-base font-semibold">
          Activos
        </h2>
        {active.length ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              Se registran solos en su día. Si el mes es más corto, el último
              día.
            </p>
            <div className="mt-2">
              <RecurringList items={active} options={options} />
            </div>
          </>
        ) : (
          <p className="mt-3 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
            Aún no tienes recurrentes. Agrega el alquiler, tus suscripciones o
            tu sueldo con “Nuevo recurrente” y se registrarán solos cada mes.
          </p>
        )}
      </Panel>

      {paused.length ? (
        <Panel aria-labelledby="recurrentes-pausados">
          <h2 id="recurrentes-pausados" className="text-base font-semibold">
            En pausa
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No se registran. Al reanudarlos, los meses en pausa no se cobran.
          </p>
          <div className="mt-2">
            <RecurringList items={paused} options={options} />
          </div>
        </Panel>
      ) : null}

      {ended.length ? (
        <Panel aria-labelledby="recurrentes-terminados">
          <h2 id="recurrentes-terminados" className="text-base font-semibold">
            Terminados
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ya registraron su último pago. Edítalos si quieres extenderlos.
          </p>
          <div className="mt-2">
            <RecurringList items={ended} options={options} />
          </div>
        </Panel>
      ) : null}
    </div>
  )
}
