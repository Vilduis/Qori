"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { formatPEN } from "@/lib/format"
import { monthLabel } from "@/lib/finance/month"
import { cn } from "@/lib/utils"

export type CashflowPoint = {
  month: string
  income: number
  expense: number
  savings: number
}

const SERIES = [
  { key: "income", label: "Ingresos", color: "var(--color-chart-income)" },
  { key: "expense", label: "Gastos", color: "var(--color-chart-expense)" },
] as const

const shortMonth = new Intl.DateTimeFormat("es-PE", {
  month: "short",
  timeZone: "UTC",
})

function monthShort(month: string) {
  const [y, m] = month.split("-").map(Number) as [number, number]
  return shortMonth.format(new Date(Date.UTC(y, m - 1, 1))).replace(".", "")
}

const full = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat("es-PE", {
  notation: "compact",
  maximumFractionDigits: 1,
})

function useReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  )
}

type TooltipProps = {
  active?: boolean
  payload?: { payload: CashflowPoint }[]
}

function CashflowTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="min-w-44 rounded-xl bg-popover px-3.5 py-3 text-sm text-popover-foreground shadow-float ring-1 ring-foreground/5">
      <p className="font-semibold first-letter:uppercase">
        {monthLabel(point.month)}
      </p>
      <dl className="mt-2 grid gap-1.5">
        {SERIES.map((s) => (
          <div key={s.key} className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-[3px]"
                style={{ background: s.color }}
              />
              {s.label}
            </dt>
            <dd className="font-medium tabular-nums">
              {formatPEN(point[s.key])}
            </dd>
          </div>
        ))}
        <div className="mt-1 flex items-center justify-between gap-4 border-t pt-1.5">
          <dt className="text-muted-foreground">Ahorro</dt>
          <dd
            className={cn(
              "font-semibold tabular-nums",
              point.savings < 0 && "text-expense"
            )}
          >
            {formatPEN(point.savings)}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function CashflowChart({
  data,
  selected,
}: {
  data: CashflowPoint[]
  selected: string
}) {
  const reduced = useReducedMotion()
  const max = Math.max(0, ...data.flatMap((d) => [d.income, d.expense]))
  const empty = max === 0
  const tick = (v: number) =>
    max >= 10_000 ? compact.format(v) : full.format(v)

  return (
    <div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-muted-foreground">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[3px]"
              style={{ background: s.color }}
            />
            {s.label}
          </li>
        ))}
      </ul>

      <div className="relative mt-4 h-64 lg:h-72">
        {empty ? (
          <div className="absolute inset-x-0 top-[38%] z-10 flex -translate-y-1/2 justify-center px-6 pl-14">
            <p className="max-w-[30ch] rounded-xl bg-card/90 px-4 py-2.5 text-center text-[0.875rem] text-muted-foreground shadow-panel backdrop-blur-sm">
              Aún no hay ingresos ni gastos. Registra el primero y aquí verás tu
              flujo de caja.
            </p>
          </div>
        ) : null}
        <div className="h-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              barGap={2}
              barCategoryGap="24%"
              margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
              accessibilityLayer={false}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border)"
                strokeWidth={1}
              />
              <XAxis
                dataKey="month"
                tickFormatter={monthShort}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                tickFormatter={tick}
                tickLine={false}
                axisLine={false}
                width={44}
                allowDecimals={false}
                domain={empty ? [0, 1000] : [0, "auto"]}
                ticks={empty ? [0, 250, 500, 750, 1000] : undefined}
                tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                active={empty ? false : undefined}
                content={<CashflowTooltip />}
                cursor={{ fill: "var(--color-muted)", opacity: 0.7 }}
                isAnimationActive={false}
              />
              {SERIES.map((s) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  fill={s.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                  isAnimationActive={!reduced}
                  animationDuration={500}
                >
                  {data.map((d) => (
                    <Cell
                      key={d.month}
                      fillOpacity={d.month === selected ? 1 : 0.45}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <details className="group mt-4">
        <summary className="w-fit cursor-pointer rounded-md text-[0.8125rem] font-medium text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
          Ver como tabla
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-sm tabular-nums">
            <caption className="sr-only">
              Ingresos, gastos y ahorro por mes
            </caption>
            <thead>
              <tr className="border-b text-left text-[0.8125rem] text-muted-foreground">
                <th scope="col" className="py-2 font-medium">
                  Mes
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Ingresos
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Gastos
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Ahorro
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((d) => (
                <tr
                  key={d.month}
                  className={cn(d.month === selected && "font-semibold")}
                >
                  <th
                    scope="row"
                    className="py-2 text-left font-[inherit] first-letter:uppercase"
                  >
                    {monthLabel(d.month)}
                  </th>
                  <td className="py-2 text-right">{formatPEN(d.income)}</td>
                  <td className="py-2 text-right">{formatPEN(d.expense)}</td>
                  <td
                    className={cn(
                      "py-2 text-right",
                      d.savings < 0 && "text-expense"
                    )}
                  >
                    {formatPEN(d.savings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
