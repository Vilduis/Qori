import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { NewPasswordForm } from "@/components/auth/new-password-form"
import { getSessionUser } from "@/lib/auth/session"

export const metadata: Metadata = { title: "Nueva contraseña" }

export default async function NewPasswordPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?error=enlace")

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
        Crea tu contraseña nueva
      </h1>
      <p className="mt-2 text-[0.9375rem] text-muted-foreground">
        Para <span className="font-medium text-foreground">{user.email}</span>.
        Después entrarás directo a tu panel.
      </p>
      <div className="mt-8">
        <NewPasswordForm />
      </div>
    </>
  )
}
