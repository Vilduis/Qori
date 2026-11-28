import type { Metadata } from "next"
import { Download, FileSpreadsheet } from "lucide-react"

import { ChangePasswordForm } from "@/components/app/change-password-form"
import { PageHeader } from "@/components/app/page-header"
import { ProfileForm } from "@/components/app/profile-form"
import { SessionsCard } from "@/components/app/sessions-card"
import {
  SettingsBody,
  SettingsCard,
  SettingsFooter,
  settingsAction,
} from "@/components/app/settings-card"
import { buttonVariants } from "@/components/ui/button"
import { getSessionUser } from "@/lib/auth/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Ajustes" }

const EXPORT_SHEETS = [
  {
    name: "Movimientos",
    detail: "Fecha, tipo, monto, cuenta, categoría y nota",
  },
  {
    name: "Resumen por mes",
    detail: "Ingresos, gastos, ahorro y % ahorrado",
  },
]

export default async function SettingsPage() {
  const user = await getSessionUser()

  return (
    <div className="grid grid-cols-1 gap-3">
      <PageHeader title="Ajustes" />

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <SettingsCard
          id="perfil"
          title="Perfil"
          description="Así te ve Qori en el menú y en el saludo del panel."
        >
          <ProfileForm
            fullName={user?.fullName ?? ""}
            email={user?.email ?? ""}
          />
        </SettingsCard>

        <SettingsCard
          id="seguridad"
          title="Contraseña"
          description="Cambia la contraseña con la que entras a Qori."
        >
          <ChangePasswordForm />
        </SettingsCard>

        <SettingsCard
          id="sesiones"
          title="Sesiones"
          description="Cierra Qori en los demás navegadores y dispositivos donde lo dejaste abierto."
        >
          <SessionsCard />
        </SettingsCard>

        <SettingsCard
          id="tus-datos"
          title="Tus datos"
          description="Descarga todo lo que registraste, cuando quieras. Solo tú puedes ver este archivo."
        >
          <SettingsBody>
            <ul className="grid gap-1 rounded-2xl bg-muted/60 p-1.5 dark:bg-muted/40">
              {EXPORT_SHEETS.map((sheet) => (
                <li
                  key={sheet.name}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2"
                >
                  <FileSpreadsheet
                    className="size-[18px] shrink-0 text-gold-deep"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 leading-tight">
                    <span className="block text-sm font-medium">
                      {sheet.name}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">
                      {sheet.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </SettingsBody>
          <SettingsFooter note="Excel (.xlsx) con formato de soles y fechas.">
            <a
              href="/ajustes/exportar"
              download
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                settingsAction,
                "gap-2 bg-card"
              )}
            >
              <Download
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Descargar Excel
            </a>
          </SettingsFooter>
        </SettingsCard>
      </div>
    </div>
  )
}
