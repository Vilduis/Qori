import type { Metadata } from "next"

import { MonthNav } from "@/components/app/month-nav"
import { PageHeader, Panel } from "@/components/app/page-header"
import {
  CategoryTabs,
  NewCategoryButton,
  type CategoryItem,
} from "@/components/finance/categories-view"
import {
  getBudgetStatus,
  getCategories,
  getTransactions,
  processRecurring,
} from "@/lib/data/finance"
import { parseCategoryTab } from "@/lib/finance/labels"
import {
  currentMonth,
  monthLabel,
  parseMonth,
  todayLima,
} from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Categorías y presupuestos" }

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; vista?: string }>
}) {
  const sp = await searchParams
  const month = parseMonth(sp.mes)
  const tab = parseCategoryTab(sp.vista)

  await processRecurring()

  const [categories, budgets, incomeTx] = await Promise.all([
    getCategories(),
    getBudgetStatus(month),
    getTransactions({ month, kind: "income", until: todayLima() }),
  ])

  const receivedBy = new Map<string, number>()
  for (const t of incomeTx) {
    if (!t.category_id) continue
    receivedBy.set(
      t.category_id,
      (receivedBy.get(t.category_id) ?? 0) + Number(t.amount)
    )
  }

  const budgetBy = new Map(budgets.map((b) => [b.categoryId, b]))
  const items: CategoryItem[] = categories.map((c) => {
    const b = budgetBy.get(c.id)
    return {
      id: c.id,
      name: c.name,
      kind: c.kind,
      icon: c.icon,
      archived: c.archived,
      budget:
        c.kind === "expense" && !c.archived
          ? {
              budget: b?.budget ?? null,
              spent: b?.spent ?? 0,
              remaining: b?.remaining ?? null,
              ratio: b?.ratio ?? null,
              status: b?.status ?? "sin_presupuesto",
            }
          : undefined,
      received:
        c.kind === "income" && !c.archived
          ? (receivedBy.get(c.id) ?? 0)
          : undefined,
    }
  })

  const order = { superado: 0, cerca: 1, ok: 2, sin_presupuesto: 3 } as const
  const expense = items
    .filter((c) => c.kind === "expense" && !c.archived)
    .sort(
      (a, b) =>
        order[a.budget!.status] - order[b.budget!.status] ||
        b.budget!.spent - a.budget!.spent ||
        a.name.localeCompare(b.name, "es")
    )
  const income = items
    .filter((c) => c.kind === "income" && !c.archived)
    .sort(
      (a, b) =>
        (b.received ?? 0) - (a.received ?? 0) ||
        a.name.localeCompare(b.name, "es")
    )
  const archived = items.filter((c) => c.archived)

  const withLimit = budgets.filter((b) => b.budget != null && b.budget > 0)
  const totalLimit = withLimit.reduce((s, b) => s + b.budget!, 0)
  const spentInLimited = withLimit.reduce((s, b) => s + b.spent, 0)
  const left = totalLimit - spentInLimited
  const attention = withLimit.filter(
    (b) => b.status === "superado" || b.status === "cerca"
  ).length

  const hrefFor = (m: string) => {
    const p = new URLSearchParams()
    if (m !== currentMonth()) p.set("mes", m)
    if (tab !== "gastos") p.set("vista", tab)
    const qs = p.toString()
    return qs ? `/categorias?${qs}` : "/categorias"
  }
  const monthName = monthLabel(month)

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Categorías y presupuestos">
        <NewCategoryButton />
      </PageHeader>

      <Panel aria-labelledby="mes-presupuesto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MonthNav
            month={month}
            hrefFor={hrefFor}
            headingId="mes-presupuesto"
          />
          <p className="text-[0.8125rem] text-muted-foreground">
            Cada límite rige desde el mes en que lo pones.
          </p>
        </div>
        {withLimit.length ? (
          <dl className="mt-6 grid gap-6 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                {left < 0 ? "Te pasaste del total" : "Te queda por gastar"}
              </dt>
              <dd
                className={cn(
                  "mt-2 text-[2.5rem] leading-none font-semibold tracking-[-0.035em] tabular-nums",
                  left < 0 && "text-expense"
                )}
              >
                {formatPEN(Math.abs(left))}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Presupuestado
              </dt>
              <dd className="mt-1.5 text-lg font-semibold tabular-nums">
                {formatPEN(totalLimit)}
              </dd>
              <dd className="text-[0.8125rem] text-muted-foreground">
                en {withLimit.length}{" "}
                {withLimit.length === 1 ? "categoría" : "categorías"}
              </dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-muted-foreground">
                Gastado en ellas
              </dt>
              <dd className="mt-1.5 text-lg font-semibold tabular-nums">
                {formatPEN(spentInLimited)}
              </dd>
              <dd
                className={cn(
                  "text-[0.8125rem]",
                  attention
                    ? "font-medium text-warning-text"
                    : "text-muted-foreground"
                )}
              >
                {attention
                  ? `${attention} ${attention === 1 ? "pide" : "piden"} atención`
                  : "Todo dentro del límite"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
            Aún no tienes límites para {monthName}. Usa “Poner límite” en una
            categoría de gasto y te avisaremos en el panel cuando te acerques.
          </p>
        )}
      </Panel>

      <Panel aria-label="Categorías">
        <CategoryTabs
          key={tab}
          tab={tab}
          month={month}
          expense={expense}
          income={income}
          archived={archived}
        />
      </Panel>
    </div>
  )
}
