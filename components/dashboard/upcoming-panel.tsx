import Link from "next/link"
import { CalendarClock, Repeat } from "lucide-react"

import { Panel } from "@/components/app/page-header"
import { CategoryIcon } from "@/components/finance/category-icon"
import { shortDate } from "@/lib/finance/month"
import { UPCOMING_DAYS, type UpcomingItem } from "@/lib/finance/upcoming"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

const LIMIT = 6

export function UpcomingPanel({ items }: { items: UpcomingItem[] }) {
  const toPay = items
    .filter((i) => i.kind === "expense")
    .reduce((s, i) => s + i.amount, 0)
  const toCollect = items
    .filter((i) => i.kind === "income")
    .reduce((s, i) => s + i.amount, 0)
  const shown = items.slice(0, LIMIT)

  return (
    <Panel aria-labelledby="proximos-30">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="proximos-30" className="text-base font-semibold">
          Próximos {UPCOMING_DAYS} días
        </h2>
        <Link
          href="/recurrentes"
          className="rounded-md text-[0.8125rem] font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Recurrentes
        </Link>
      </div>

      {items.length ? (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted/60 px-3.5 py-3">
              <dt className="text-[0.75rem] font-medium text-muted-foreground">
                Por pagar
              </dt>
              <dd className="mt-0.5 font-semibold tabular-nums">
                {formatPEN(toPay)}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/60 px-3.5 py-3">
              <dt className="text-[0.75rem] font-medium text-muted-foreground">
                Por cobrar
              </dt>
              <dd className="mt-0.5 font-semibold text-income tabular-nums">
                {formatPEN(toCollect)}
              </dd>
            </div>
          </dl>

          <ul className="mt-3 divide-y">
            {shown.map((i) => (
              <li key={i.key} className="flex items-center gap-3 py-3">
                <CategoryIcon
                  icon={i.categoryIcon}
                  kind={i.kind}
                  className="size-9 rounded-lg"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.9375rem] font-medium">
                    {i.title}
                  </span>
                  <span className="flex items-center gap-1 truncate text-[0.8125rem] text-muted-foreground">
                    {i.source === "recurrente" ? (
                      <Repeat
                        className="size-3 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : (
                      <CalendarClock
                        className="size-3 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                    <span className="sr-only">
                      {i.source === "recurrente"
                        ? "Recurrente: "
                        : "Programado: "}
                    </span>
                    {shortDate(i.date)}
                    {i.installment ? ` · ${i.installment}` : ""} ·{" "}
                    {i.accountName}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-[0.9375rem] font-semibold tabular-nums",
                    i.kind === "income" && "text-income",
                    i.kind === "transfer" && "text-muted-foreground"
                  )}
                >
                  {i.kind === "income" ? "+" : i.kind === "expense" ? "−" : ""}
                  {formatPEN(i.amount)}
                </span>
              </li>
            ))}
          </ul>
          {items.length > LIMIT ? (
            <p className="pt-1 text-[0.8125rem] text-muted-foreground">
              Y {items.length - LIMIT} más en este periodo.
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-3 text-[0.9375rem] text-muted-foreground">
          Nada por pagar ni cobrar en los próximos {UPCOMING_DAYS} días. Agrega
          tus suscripciones o cuotas en{" "}
          <Link
            href="/recurrentes"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Recurrentes
          </Link>
          .
        </p>
      )}
    </Panel>
  )
}
