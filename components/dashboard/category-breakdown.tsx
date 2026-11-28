import { CircleAlert, TriangleAlert } from "lucide-react"

import { CategoryIcon } from "@/components/finance/category-icon"
import type { BudgetRow } from "@/lib/data/finance"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

const percent = new Intl.NumberFormat("es-PE", {
  style: "percent",
  maximumFractionDigits: 0,
})

const statusOrder = { superado: 0, cerca: 1, ok: 2, sin_presupuesto: 3 } as const

/** Categorías con gasto o presupuesto: primero las que piden atención. */
export function sortBudgetRows(rows: BudgetRow[]) {
  return rows
    .filter((r) => r.spent > 0 || r.budget != null)
    .sort(
      (a, b) =>
        statusOrder[a.status] - statusOrder[b.status] || b.spent - a.spent
    )
}

function StatusTag({ status }: { status: BudgetRow["status"] }) {
  if (status === "superado")
    return (
      <span className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-expense">
        <CircleAlert className="size-3.5" strokeWidth={2} aria-hidden="true" />
        Superado
      </span>
    )
  if (status === "cerca")
    return (
      <span className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-warning-text">
        <TriangleAlert className="size-3.5" strokeWidth={2} aria-hidden="true" />
        Cerca del límite
      </span>
    )
  return null
}

export function CategoryBreakdown({
  rows,
  limit = 6,
}: {
  rows: BudgetRow[]
  limit?: number
}) {
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0)
  const maxSpent = Math.max(0, ...rows.map((r) => r.spent))
  const shown = rows.slice(0, limit)

  return (
    <ul className="grid gap-5">
      {shown.map((r) => {
        const hasBudget = r.budget != null && r.budget > 0
        const fill = hasBudget
          ? Math.min(r.ratio ?? 0, 1)
          : maxSpent > 0
            ? r.spent / maxSpent
            : 0
        return (
          <li key={r.categoryId} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
            <CategoryIcon icon={r.icon} kind="expense" className="size-9 rounded-lg" />
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-[0.9375rem] font-medium">{r.name}</p>
                <p className="shrink-0 text-[0.9375rem] font-semibold tabular-nums">
                  {formatPEN(r.spent)}
                </p>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                role={hasBudget ? "progressbar" : undefined}
                aria-label={hasBudget ? `Presupuesto de ${r.name}` : undefined}
                aria-valuemin={hasBudget ? 0 : undefined}
                aria-valuemax={hasBudget ? 100 : undefined}
                aria-valuenow={
                  hasBudget ? Math.round((r.ratio ?? 0) * 100) : undefined
                }
                aria-hidden={hasBudget ? undefined : true}
              >
                <div
                  className={cn(
                    "h-full rounded-full",
                    r.status === "superado"
                      ? "bg-expense"
                      : r.status === "cerca"
                        ? "bg-warning"
                        : "bg-chart-expense"
                  )}
                  style={{ width: `${Math.max(fill * 100, r.spent > 0 ? 2 : 0)}%` }}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[0.8125rem] text-muted-foreground">
                <span className="tabular-nums">
                  {hasBudget
                    ? r.status === "superado"
                      ? `Te pasaste por ${formatPEN(-(r.remaining ?? 0))} · límite ${formatPEN(r.budget!)}`
                      : (r.remaining ?? 0) <= 0
                        ? `Llegaste al límite de ${formatPEN(r.budget!)}`
                        : `Quedan ${formatPEN(r.remaining ?? 0)} de ${formatPEN(r.budget!)}`
                    : totalSpent > 0
                      ? `${percent.format(r.spent / totalSpent)} de tus gastos · sin presupuesto`
                      : "Sin gastos este mes"}
                </span>
                <StatusTag status={r.status} />
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
