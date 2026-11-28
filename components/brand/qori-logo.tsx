import { cn } from "@/lib/utils"

/** Isotipo de Qori: una moneda con la cola de la Q. */
export function QoriMark({
  className,
  tone = "gold",
}: {
  className?: string
  tone?: "gold" | "ink"
}) {
  const field = tone === "gold" ? "var(--gold)" : "var(--gold-ink)"
  const ink = tone === "gold" ? "var(--gold-ink)" : "var(--gold)"
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" fill={field} />
      <circle cx="16" cy="14.5" r="7.5" fill="none" stroke={ink} strokeWidth="3" />
      <path
        d="M16.5 18.5 23.5 24"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function QoriLogo({
  className,
  tone = "gold",
}: {
  className?: string
  tone?: "gold" | "ink"
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]",
        className
      )}
    >
      <QoriMark tone={tone} />
      Qori
    </span>
  )
}
