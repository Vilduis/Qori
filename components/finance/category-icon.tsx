import {
  ArrowLeftRight,
  Baby,
  BookOpen,
  Briefcase,
  Bus,
  Car,
  Circle,
  CircleEllipsis,
  CirclePlus,
  Coffee,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  Landmark,
  PawPrint,
  PiggyBank,
  Pill,
  Plane,
  Plug,
  Popcorn,
  Receipt,
  Repeat,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Utensils,
  Wifi,
  type LucideIcon,
} from "lucide-react"

import type { CategoryIconName } from "@/lib/finance/labels"
import type { TransactionKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

export const categoryIcons: Record<CategoryIconName, LucideIcon> = {
  utensils: Utensils,
  coffee: Coffee,
  "shopping-cart": ShoppingCart,
  "shopping-bag": ShoppingBag,
  shirt: Shirt,
  bus: Bus,
  car: Car,
  fuel: Fuel,
  plane: Plane,
  house: House,
  plug: Plug,
  wifi: Wifi,
  smartphone: Smartphone,
  "heart-pulse": HeartPulse,
  pill: Pill,
  dumbbell: Dumbbell,
  "graduation-cap": GraduationCap,
  "book-open": BookOpen,
  popcorn: Popcorn,
  "gamepad-2": Gamepad2,
  gift: Gift,
  "paw-print": PawPrint,
  baby: Baby,
  repeat: Repeat,
  receipt: Receipt,
  landmark: Landmark,
  briefcase: Briefcase,
  "hand-coins": HandCoins,
  "trending-up": TrendingUp,
  "piggy-bank": PiggyBank,
  "circle-plus": CirclePlus,
  "circle-ellipsis": CircleEllipsis,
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
    kind === "transfer"
      ? ArrowLeftRight
      : (icon && categoryIcons[icon as CategoryIconName]) || Circle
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
