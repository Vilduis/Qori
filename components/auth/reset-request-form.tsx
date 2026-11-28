"use client"

import Link from "next/link"
import { useActionState } from "react"
import { ArrowLeft } from "lucide-react"

import { requestPasswordReset } from "@/app/(auth)/actions"
import { initialFormState } from "@/lib/auth/schemas"

import { Field, FormAlert, SubmitButton } from "./form-parts"

export function ResetRequestForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    initialFormState
  )

  if (state.status === "success") {
    return (
      <div className="grid gap-6">
        <FormAlert tone="success">
          <p className="font-medium">Revisa tu correo</p>
          <p className="mt-1 text-muted-foreground">
            Si{" "}
            <span className="font-medium text-foreground">
              {state.values?.email}
            </span>{" "}
            tiene una cuenta en Qori, te llegará un enlace para crear una
            contraseña nueva. Puede tardar un par de minutos; mira también en
            spam.
          </p>
        </FormAlert>
        <BackToLogin />
      </div>
    )
  }

  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate className="grid gap-5">
      {state.message ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <Field
        name="email"
        label="Correo de tu cuenta"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="tu@correo.com"
        defaultValue={state.values?.email}
        error={errors.email}
        autoFocus
        required
      />

      <div className="grid gap-4 pt-1">
        <SubmitButton pending={pending} pendingLabel="Enviando enlace…">
          Enviar enlace
        </SubmitButton>
        <BackToLogin />
      </div>
    </form>
  )
}

function BackToLogin() {
  return (
    <Link
      href="/login"
      className="inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} />
      Volver a iniciar sesión
    </Link>
  )
}
