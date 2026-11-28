"use client"

import Link from "next/link"
import { useActionState } from "react"

import { signIn } from "@/app/(auth)/actions"
import { initialFormState } from "@/lib/auth/schemas"

import { Field, FormAlert, PasswordField, SubmitButton } from "./form-parts"

export function LoginForm({
  next,
  notice,
}: {
  next?: string
  notice?: string
}) {
  const [state, action, pending] = useActionState(signIn, initialFormState)
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate className="grid gap-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {state.message ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : notice ? (
        <FormAlert tone="error">{notice}</FormAlert>
      ) : null}

      <Field
        name="email"
        label="Correo"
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

      <PasswordField
        name="password"
        label="Contraseña"
        autoComplete="current-password"
        error={errors.password}
        required
        labelAside={
          <Link
            href="/recuperar"
            className="rounded text-[0.8125rem] font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        }
      />

      <div className="pt-1">
        <SubmitButton pending={pending} pendingLabel="Entrando…">
          Entrar
        </SubmitButton>
      </div>
    </form>
  )
}
