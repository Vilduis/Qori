"use client"

import { useActionState, useEffect, useRef } from "react"

import { changePassword } from "@/app/(app)/ajustes/actions"
import {
  SettingsBody,
  SettingsFooter,
  settingsAction,
} from "@/components/app/settings-card"
import {
  FormAlert,
  PasswordField,
  SubmitButton,
} from "@/components/auth/form-parts"
import { initialFormState } from "@/lib/auth/schemas"

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(
    changePassword,
    initialFormState
  )
  const formRef = useRef<HTMLFormElement>(null)
  const errors = state.fieldErrors ?? {}

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset()
  }, [state])

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="flex flex-1 flex-col"
    >
      <SettingsBody>
        {state.message ? (
          <FormAlert tone={state.status === "success" ? "success" : "error"}>
            {state.message}
          </FormAlert>
        ) : null}

        <PasswordField
          name="current"
          label="Contraseña actual"
          autoComplete="current-password"
          error={errors.current}
          required
        />
        <PasswordField
          name="password"
          label="Contraseña nueva"
          autoComplete="new-password"
          hint="Mínimo 8 caracteres."
          error={errors.password}
          required
        />
        <PasswordField
          name="confirm"
          label="Repite la contraseña nueva"
          autoComplete="new-password"
          error={errors.confirm}
          required
        />
      </SettingsBody>
      <SettingsFooter note="Te pediremos la actual para confirmar que eres tú.">
        <SubmitButton
          pending={pending}
          pendingLabel="Guardando…"
          className={settingsAction}
        >
          Cambiar contraseña
        </SubmitButton>
      </SettingsFooter>
    </form>
  )
}
