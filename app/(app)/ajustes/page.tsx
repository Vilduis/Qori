import type { Metadata } from "next"

import { ChangePasswordForm } from "@/components/app/change-password-form"
import { getSessionUser } from "@/lib/auth/session"

export const metadata: Metadata = { title: "Ajustes" }

export default async function SettingsPage() {
  const user = await getSessionUser()

  return (
    <div className="grid grid-cols-1 gap-3">
      <header className="rounded-[28px] bg-card px-6 py-5 shadow-panel sm:px-8">
        <h1 className="text-lg font-semibold">Ajustes</h1>
      </header>

      <section
        aria-labelledby="seguridad"
        className="grid gap-8 rounded-[28px] bg-card px-6 py-8 shadow-panel sm:px-8 md:grid-cols-[minmax(0,18rem)_minmax(0,26rem)] md:gap-12"
      >
        <div>
          <h2 id="seguridad" className="text-base font-semibold">
            Contraseña
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Cambia la contraseña con la que entras como{" "}
            <span className="font-medium break-all text-foreground">
              {user?.email}
            </span>
            . Te pediremos la actual para confirmar que eres tú.
          </p>
        </div>
        <ChangePasswordForm />
      </section>
    </div>
  )
}
