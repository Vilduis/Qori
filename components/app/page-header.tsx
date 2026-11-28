export function PageHeader({
  title,
  children,
}: {
  title: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-3 rounded-[28px] bg-card px-6 py-4 shadow-panel sm:px-8">
      <h1 className="text-lg font-semibold">{title}</h1>
      {children ? (
        <div className="flex items-center gap-2">{children}</div>
      ) : null}
    </header>
  )
}

export function Panel({
  className = "",
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={`rounded-[28px] bg-card px-6 py-6 shadow-panel sm:px-8 sm:py-7 ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}
