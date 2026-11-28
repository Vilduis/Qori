"use client"

import { useActionState } from "react"

import { setNewPassword } from "@/app/(auth)/actions"
import { initialFormState } from "@/lib/auth/schemas"

import { FormAlert, PasswordField, SubmitButton } from "./form-parts"

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(
    setNewPassword,
    initialFormState
  )
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate className="grid gap-5">
      {state.message ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <PasswordField
        name="password"
        label="Contraseña nueva"
        autoComplete="new-password"
        hint="Mínimo 8 caracteres."
        error={errors.password}
        autoFocus
        required
      />
      <PasswordField
        name="confirm"
        label="Repite la contraseña"
        autoComplete="new-password"
        error={errors.confirm}
        required
      />

      <div className="pt-1">
        <SubmitButton pending={pending} pendingLabel="Guardando…">
          Guardar y entrar
        </SubmitButton>
      </div>
    </form>
  )
}
