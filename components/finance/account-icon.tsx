import { CreditCard, Landmark, Smartphone, Wallet } from "lucide-react"

import type { AccountType } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

const icons = {
  cash: Wallet,
  bank: Landmark,
  credit_card: CreditCard,
  wallet: Smartphone,
} as const

export function AccountIcon({
  type,
  className,
}: {
  type: AccountType
  className?: string
}) {
  const Icon = icons[type] ?? Wallet
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-ink dark:text-gold",
        className
      )}
    >
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </span>
  )
}
