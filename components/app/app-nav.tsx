"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeftRight,
  LayoutGrid,
  Repeat,
  Settings,
  Target,
  Wallet,
} from "lucide-react"

import { WithTooltip } from "@/components/app/icon-action"
import { cn } from "@/lib/utils"

const items = [
  { href: "/", label: "Panel", icon: LayoutGrid },
  { href: "/movimientos", label: "Movimientos", icon: ArrowLeftRight },
  { href: "/cuentas", label: "Cuentas", icon: Wallet },
  { href: "/categorias", label: "Presupuestos", icon: Target },
  { href: "/recurrentes", label: "Recurrentes", icon: Repeat },
  { href: "/ajustes", label: "Ajustes", icon: Settings },
] as const

export function AppNav({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Principal">
      <ul className={cn(compact ? "flex gap-0.5 sm:gap-1" : "grid gap-1")}>
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href)
          const link = (
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={compact ? label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                compact ? "size-9 justify-center sm:size-10" : "px-3 py-2.5",
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              )}
            >
              <Icon
                className={cn("size-[18px]", active && "text-gold-deep")}
                strokeWidth={1.75}
              />
              {compact ? null : label}
            </Link>
          )
          return (
            <li key={href}>
              {compact ? (
                <WithTooltip label={label} side="bottom">
                  {link}
                </WithTooltip>
              ) : (
                link
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
