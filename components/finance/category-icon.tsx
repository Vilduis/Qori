import {
  ArrowLeftRight,
  Briefcase,
  Bus,
  Circle,
  CircleEllipsis,
  CirclePlus,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  Plug,
  Popcorn,
  Repeat,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react"

import type { TransactionKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

// Nombres que guarda la columna categories.icon (ver seed en la migración).
const icons: Record<string, LucideIcon> = {
  utensils: Utensils,
  bus: Bus,
  house: House,
  plug: Plug,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  popcorn: Popcorn,
  "shopping-bag": ShoppingBag,
  repeat: Repeat,
  "circle-ellipsis": CircleEllipsis,
  briefcase: Briefcase,
  "hand-coins": HandCoins,
  "circle-plus": CirclePlus,
}

export function CategoryIcon({
  icon,
  kind,
  className,
}: {
  icon?: string | null
  kind: TransactionKind
  className?: string
}) {
  const Icon =
    kind === "transfer" ? ArrowLeftRight : (icon && icons[icon]) || Circle
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl",
        kind === "income"
          ? "bg-income/12 text-income"
          : kind === "transfer"
            ? "bg-muted text-muted-foreground"
            : "bg-gold-soft text-gold-ink dark:text-gold",
        className
      )}
    >
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </span>
  )
}
