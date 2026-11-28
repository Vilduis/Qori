import type { Metadata } from "next"

import { LoginForm } from "@/components/auth/login-form"
import { safeNext } from "@/lib/auth/redirect"

export const metadata: Metadata = { title: "Iniciar sesión" }

const notices: Record<string, string> = {
  enlace:
    "Ese enlace ya venció o se usó antes. Pide uno nuevo desde “¿Olvidaste tu contraseña?”.",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  const target = safeNext(next, "")

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
        Inicia sesión
      </h1>
      <p className="mt-2 text-[0.9375rem] text-muted-foreground">
        Entra con el correo y la contraseña de tu cuenta.
      </p>
      <div className="mt-8">
        <LoginForm
          next={target || undefined}
          notice={error ? notices[error] : undefined}
        />
      </div>
    </>
  )
}
