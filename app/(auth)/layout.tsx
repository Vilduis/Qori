import { QoriLogo } from "@/components/brand/qori-logo"
import { DashboardPreview } from "@/components/auth/dashboard-preview"

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-svh bg-background p-0 lg:p-3">
      <div className="grid min-h-svh lg:min-h-[calc(100svh-1.5rem)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-3">
        {/* Columna del formulario */}
        <div className="flex min-h-svh flex-col bg-card lg:min-h-0 lg:rounded-[28px] lg:shadow-panel">
          {/* Banda de marca en móvil */}
          <header className="bg-gold px-5 pt-6 pb-10 text-gold-ink lg:hidden">
            <QoriLogo tone="ink" />
          </header>
          <header className="hidden px-10 pt-9 lg:block xl:px-14">
            <QoriLogo />
          </header>

          <main className="-mt-4 flex flex-1 items-start rounded-t-3xl bg-card px-5 pt-8 pb-10 sm:px-10 sm:pt-12 lg:mt-0 lg:rounded-none lg:bg-transparent lg:pt-[max(3rem,calc(50svh-17rem))] lg:pb-12 xl:px-14">
            <div className="mx-auto w-full max-w-[24rem]">{children}</div>
          </main>

          <footer className="px-5 pb-6 text-[0.8125rem] text-muted-foreground sm:px-10 lg:pb-9 xl:px-14">
            Acceso privado. Las cuentas las crea quien administra Qori.
          </footer>
        </div>

        {/* Columna visual */}
        <div className="sticky top-3 hidden h-[calc(100svh-1.5rem)] lg:block">
          <DashboardPreview />
        </div>
      </div>
    </div>
  )
}
