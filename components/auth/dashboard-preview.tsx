import {
  BellRing,
  CreditCard,
  Landmark,
  Smartphone,
  Wallet,
} from "lucide-react"

import { formatPEN, formatPENRounded } from "@/lib/format"
import { cn } from "@/lib/utils"

/*
 * Vista previa del panel de Qori para la pantalla de acceso.
 * Todos los montos son DATOS DE EJEMPLO (sintéticos), rotulados en pantalla.
 */

const BUDGETED = 3800
const SPENT = 2515.5
const LEFT = BUDGETED - SPENT

const budgets = [
  { name: "Comida", spent: 612, limit: 900 },
  { name: "Transporte", spent: 164, limit: 400 },
  { name: "Ocio", spent: 276, limit: 300 },
  { name: "Suscripciones", spent: 128.4, limit: 120 },
] as const

const accounts = [
  { name: "Efectivo", amount: 320, icon: Wallet },
  { name: "BCP", amount: 4915.2, icon: Landmark },
  { name: "Yape", amount: 186.4, icon: Smartphone },
  { name: "Visa", amount: -612.3, icon: CreditCard },
] as const

const flow = [
  { m: "Jun", in: 4800, out: 3900 },
  { m: "Jul", in: 4800, out: 4350 },
  { m: "Ago", in: 5100, out: 3600 },
  { m: "Set", in: 4950, out: 3880 },
  { m: "Oct", in: 5200, out: 3410 },
  { m: "Nov", in: 5200, out: 2515.5 },
] as const

const FLOW_MAX = 5400

const movements = [
  { what: "Plaza Vea", cat: "Comida", acc: "Yape", day: "24 nov", amount: -86.4 },
  { what: "Netflix", cat: "Suscripciones", acc: "Visa", day: "23 nov", amount: -44.9 },
  { what: "Sueldo", cat: "Ingreso", acc: "BCP", day: "22 nov", amount: 2600 },
  { what: "Metropolitano", cat: "Transporte", acc: "Efectivo", day: "22 nov", amount: -12 },
  { what: "Cine Planet", cat: "Ocio", acc: "Visa", day: "21 nov", amount: -58 },
] as const

function budgetTone(ratio: number) {
  if (ratio > 1) return "expense"
  if (ratio >= 0.85) return "warning"
  return "ok"
}

export function DashboardPreview() {
  return (
    <div
      role="img"
      aria-label="Vista previa del panel de Qori con datos de ejemplo: saldo disponible del mes, presupuestos por categoría, cuentas, flujo de caja y últimos movimientos."
      className="relative h-full min-h-0 overflow-hidden rounded-[28px] bg-gold text-gold-ink"
    >
      <div aria-hidden="true" className="flex h-full min-h-0 flex-col">
        <div className="flex justify-end px-10 pt-8 xl:px-14">
          <span className="rounded-full bg-gold-ink/10 px-3 py-1 text-xs font-medium text-gold-ink/80">
            Vista previa · datos de ejemplo
          </span>
        </div>

        {/* Ventana del panel, recortada por los bordes derecho e inferior */}
        <div className="relative mt-14 ml-10 flex min-h-0 flex-1 flex-col xl:ml-14">
          <Toast />
          <div className="flex-1 rounded-tl-[22px] bg-background p-3 text-foreground shadow-float">
            <div className="grid grid-cols-[1.15fr_1fr] gap-3">
              <LeftThisMonth />
              <Flow />
              <Budgets />
              <Accounts />
              <Movements />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Toast() {
  return (
    <div className="absolute -top-7 left-8 z-10 flex animate-rise items-center gap-3 rounded-2xl bg-card py-2.5 pr-4 pl-2.5 text-card-foreground shadow-float [animation-delay:900ms]">
      <span className="grid size-8 place-items-center rounded-xl bg-warning/15 text-warning-text">
        <BellRing className="size-4" strokeWidth={1.75} />
      </span>
      <span className="text-[0.8125rem] leading-tight">
        <span className="block font-semibold">Ocio va en 92%</span>
        <span className="text-muted-foreground">
          Te quedan {formatPEN(24)} hasta fin de mes
        </span>
      </span>
    </div>
  )
}

function Panel({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-5 text-card-foreground shadow-panel",
        className
      )}
    >
      {children}
    </div>
  )
}

function PanelTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[0.8125rem] font-medium text-muted-foreground">
      {children}
    </p>
  )
}

function LeftThisMonth() {
  const spentRatio = SPENT / BUDGETED
  return (
    <Panel>
      <PanelTitle>Te quedan en noviembre</PanelTitle>
      <p className="mt-2 text-[2.5rem] leading-none font-semibold tracking-[-0.035em] tabular-nums">
        {formatPEN(LEFT)}
      </p>
      <p className="mt-2.5 text-xs text-muted-foreground tabular-nums">
        Gastaste {formatPENRounded(SPENT)} de {formatPENRounded(BUDGETED)}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-gold-soft">
        <div
          className="h-full origin-left animate-fill-x rounded-full bg-gold-deep [animation-delay:200ms]"
          style={{ width: `${spentRatio * 100}%` }}
        />
      </div>
    </Panel>
  )
}

function Flow() {
  return (
    <Panel>
      <div className="flex items-baseline justify-between gap-2">
        <PanelTitle>Flujo de caja</PanelTitle>
        <span className="flex gap-2.5 text-[0.6875rem] text-muted-foreground">
          <span className="flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-income" />
            Ingresos
          </span>
          <span className="flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-expense" />
            Gastos
          </span>
        </span>
      </div>
      <div className="mt-3 flex h-[88px] items-end justify-between gap-2">
        {flow.map((d, i) => (
          <div key={d.m} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-[70px] w-full items-end justify-center gap-[3px]">
              <span
                className="w-1/3 max-w-2 origin-bottom animate-fill-y rounded-t-[3px] bg-income"
                style={{
                  height: `${(d.in / FLOW_MAX) * 100}%`,
                  animationDelay: `${200 + i * 60}ms`,
                }}
              />
              <span
                className="w-1/3 max-w-2 origin-bottom animate-fill-y rounded-t-[3px] bg-expense/85"
                style={{
                  height: `${(d.out / FLOW_MAX) * 100}%`,
                  animationDelay: `${240 + i * 60}ms`,
                }}
              />
            </div>
            <span
              className={cn(
                "text-[0.625rem] text-muted-foreground",
                i === flow.length - 1 && "font-semibold text-foreground"
              )}
            >
              {d.m}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function Budgets() {
  return (
    <Panel>
      <PanelTitle>Presupuestos</PanelTitle>
      <ul className="mt-4 grid gap-3.5">
        {budgets.map((b, i) => {
          const ratio = b.spent / b.limit
          const tone = budgetTone(ratio)
          return (
            <li key={b.name}>
              <div className="flex items-baseline justify-between gap-2 text-[0.8125rem]">
                <span className="font-medium">{b.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  <span
                    className={cn(
                      "font-medium text-foreground",
                      tone === "expense" && "text-expense",
                      tone === "warning" && "text-warning-text"
                    )}
                  >
                    {formatPENRounded(b.spent)}
                  </span>{" "}
                  / {formatPENRounded(b.limit)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full origin-left animate-fill-x rounded-full bg-gold-deep",
                    tone === "warning" && "bg-warning",
                    tone === "expense" && "bg-expense"
                  )}
                  style={{
                    width: `${Math.min(ratio, 1) * 100}%`,
                    animationDelay: `${420 + i * 90}ms`,
                  }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

function Accounts() {
  return (
    <Panel>
      <PanelTitle>Cuentas</PanelTitle>
      <ul className="mt-3 grid">
        {accounts.map(({ name, amount, icon: Icon }) => (
          <li
            key={name}
            className="flex items-center gap-2.5 py-1.5 text-[0.8125rem]"
          >
            <Icon
              className="size-4 text-muted-foreground"
              strokeWidth={1.75}
            />
            <span className="font-medium">{name}</span>
            <span
              className={cn(
                "ml-auto tabular-nums",
                amount < 0 && "text-expense"
              )}
            >
              {formatPEN(amount)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Movements() {
  return (
    // Se muestran solo filas completas según la altura disponible.
    <Panel className="col-span-2 [@media(max-height:699px)]:hidden">
      <PanelTitle>Últimos movimientos</PanelTitle>
      <table className="mt-2 w-full text-left text-[0.8125rem]">
        <tbody>
          {movements.map((m, i) => (
            <tr
              key={m.what + m.day}
              className={cn(
                "border-t first:border-0",
                i === 2 && "[@media(max-height:779px)]:hidden",
                i >= 3 && "[@media(max-height:859px)]:hidden"
              )}
            >
              <td className="py-2.5 font-medium">{m.what}</td>
              <td className="py-2.5 text-muted-foreground">{m.cat}</td>
              <td className="py-2.5 text-muted-foreground">{m.acc}</td>
              <td className="py-2.5 text-muted-foreground tabular-nums">{m.day}</td>
              <td
                className={cn(
                  "py-2.5 text-right font-medium tabular-nums",
                  m.amount > 0 ? "text-income" : "text-foreground"
                )}
              >
                {m.amount > 0 ? "+" : "−"}
                {formatPEN(Math.abs(m.amount))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}
