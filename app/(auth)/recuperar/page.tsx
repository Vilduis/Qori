import type { Metadata } from "next"

import { ResetRequestForm } from "@/components/auth/reset-request-form"

export const metadata: Metadata = { title: "Recuperar contraseña" }

export default function RecoverPage() {
  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
        Recupera tu contraseña
      </h1>
      <p className="mt-2 text-[0.9375rem] text-muted-foreground">
        Escribe el correo de tu cuenta y te enviaremos un enlace para crear una
        contraseña nueva.
      </p>
      <div className="mt-8">
        <ResetRequestForm />
      </div>
    </>
  )
}
