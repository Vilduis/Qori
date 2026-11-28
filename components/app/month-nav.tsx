import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { WithTooltip } from "@/components/app/icon-action"
import { currentMonth, monthLabel, shiftMonth } from "@/lib/finance/month"
import { cn } from "@/lib/utils"

const arrow =
  "grid size-9 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"

export function MonthNav({
  month,
  hrefFor,
  headingId,
}: {
  month: string
  hrefFor: (month: string) => string
  headingId?: string
}) {
  const isCurrent = month >= currentMonth()
  return (
    <div className="flex items-center gap-1">
      <WithTooltip label="Mes anterior">
        <Link
          href={hrefFor(shiftMonth(month, -1))}
          aria-label="Mes anterior"
          className={arrow}
        >
          <ChevronLeft className="size-5" strokeWidth={1.75} />
        </Link>
      </WithTooltip>
      <h2
        id={headingId}
        className="min-w-[10.5rem] text-center text-lg font-semibold tracking-[-0.01em] first-letter:uppercase"
      >
        {monthLabel(month)}
      </h2>
      <WithTooltip label="Mes siguiente">
        <Link
          href={hrefFor(shiftMonth(month, 1))}
          aria-label="Mes siguiente"
          aria-disabled={isCurrent || undefined}
          tabIndex={isCurrent ? -1 : undefined}
          className={cn(arrow, isCurrent && "pointer-events-none opacity-30")}
        >
          <ChevronRight className="size-5" strokeWidth={1.75} />
        </Link>
      </WithTooltip>
      {!isCurrent ? (
        <Link
          href={hrefFor(currentMonth())}
          className="ml-2 rounded-lg px-2 py-1 text-[0.8125rem] font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Ir a este mes
        </Link>
      ) : null}
    </div>
  )
}
