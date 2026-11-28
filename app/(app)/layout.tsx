import { redirect } from "next/navigation"
import { LogOut } from "lucide-react"

import { signOut } from "@/app/(auth)/actions"
import { QoriLogo, QoriMark } from "@/components/brand/qori-logo"
import { AppNav } from "@/components/app/app-nav"
import { WithTooltip } from "@/components/app/icon-action"
import { Toaster } from "@/components/ui/sonner"
import { getSessionUser } from "@/lib/auth/session"

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser()
  if (!user) redirect("/login")

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-3 lg:p-3">
      <aside className="sticky top-3 hidden h-[calc(100svh-1.5rem)] flex-col rounded-[28px] bg-sidebar p-5 shadow-panel lg:flex">
        <div className="px-2 pt-2 pb-8">
          <QoriLogo />
        </div>
        <AppNav />
        <div className="mt-auto grid gap-3 border-t pt-4">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-9 place-items-center rounded-full bg-gold-soft text-sm font-semibold text-gold-ink dark:text-gold">
              {user.name.slice(0, 1) || "Q"}
            </span>
            <span className="min-w-0 text-sm leading-tight">
              <span className="block truncate font-medium">{user.name}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </span>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <LogOut className="size-[18px]" strokeWidth={1.75} />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="sm:hidden">
          <QoriMark className="size-7" />
          <span className="sr-only">Qori</span>
        </span>
        <QoriLogo className="hidden text-lg sm:inline-flex [&_svg]:size-7" />
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <AppNav compact />
          <form action={signOut}>
            <WithTooltip label="Cerrar sesión" side="bottom">
              <button
                type="submit"
                aria-label="Cerrar sesión"
                className="grid size-9 place-items-center rounded-xl text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-10"
              >
                <LogOut className="size-[18px]" strokeWidth={1.75} />
              </button>
            </WithTooltip>
          </form>
        </div>
      </header>

      <div className="min-w-0 px-4 py-5 sm:px-6 lg:p-0">{children}</div>
      <Toaster position="bottom-right" />
    </div>
  )
}
