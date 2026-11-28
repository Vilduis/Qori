import { Progress } from "@/components/ui/progress"
import type { BudgetStatus } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

export function BudgetBar({
  fill,
  status,
  spent,
  label,
  className,
}: {
  fill: number
  status: BudgetStatus
  spent: number
  label?: string
  className?: string
}) {
  const value = Math.max(Math.min(fill, 1) * 100, spent > 0 ? 2 : 0)
  return (
    <Progress
      value={value}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "mt-2 gap-0 **:data-[slot=progress-indicator]:rounded-full",
        status === "superado"
          ? "**:data-[slot=progress-indicator]:bg-expense"
          : status === "cerca"
            ? "**:data-[slot=progress-indicator]:bg-warning"
            : "**:data-[slot=progress-indicator]:bg-chart-expense",
        className
      )}
    />
  )
}
