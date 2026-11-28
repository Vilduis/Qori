import { cn } from "@/lib/utils"

export function SettingsCard({
  id,
  title,
  description,
  children,
  className,
}: {
  id: string
  title: string
  description: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "flex flex-col overflow-hidden rounded-[28px] bg-card shadow-panel",
        className
      )}
    >
      <div className="px-6 pt-6 sm:px-8 sm:pt-7">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  )
}

export function SettingsBody({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "grid flex-1 content-start gap-5 px-6 pt-5 pb-7 sm:px-8",
        className
      )}
    >
      {children}
    </div>
  )
}

export function SettingsFooter({
  note,
  children,
}: {
  note?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t bg-muted/45 px-6 py-4 sm:px-8 dark:bg-muted/30">
      {note ? (
        <p className="min-w-0 flex-1 basis-56 text-[0.8125rem] text-muted-foreground">
          {note}
        </p>
      ) : (
        <span aria-hidden="true" />
      )}
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  )
}

export const settingsAction = "h-10 w-auto rounded-xl px-4 text-sm"
