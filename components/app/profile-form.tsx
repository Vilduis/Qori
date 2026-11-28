"use client"

import { toast } from "sonner"

import { updateProfile } from "@/app/(app)/ajustes/actions"
import {
  SettingsBody,
  SettingsFooter,
  settingsAction,
} from "@/components/app/settings-card"
import { Field, FormAlert, SubmitButton } from "@/components/auth/form-parts"
import {
  useFormAction,
  useOnSuccess,
} from "@/components/finance/use-form-action"
import { idleState } from "@/lib/finance/schemas"

export function ProfileForm({
  fullName,
  email,
}: {
  fullName: string
  email: string
}) {
  const [state, onSubmit, pending] = useFormAction(updateProfile, idleState)
  const errors = state.fieldErrors ?? {}

  useOnSuccess(state, (s) => toast.success(s.message))

  const initial = (fullName || email).trim().charAt(0).toUpperCase() || "Q"

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col">
      <SettingsBody>
        <div className="flex items-center gap-4 rounded-2xl bg-muted/60 p-3 pr-4 dark:bg-muted/40">
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-gold-soft text-lg font-semibold text-gold-ink dark:text-gold"
          >
            {initial}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-medium">
              {fullName || "Sin nombre"}
            </span>
            <span className="mt-0.5 block truncate text-[0.8125rem] text-muted-foreground">
              {email}
            </span>
          </span>
        </div>

        {state.message && state.status === "error" ? (
          <FormAlert tone="error">{state.message}</FormAlert>
        ) : null}
        <Field
          name="full_name"
          label="Nombre"
          placeholder="Tu nombre y apellido"
          defaultValue={fullName}
          autoComplete="name"
          maxLength={80}
          error={errors.full_name}
          required
        />
      </SettingsBody>
      <SettingsFooter note="Usamos tu primer nombre para saludarte en el panel.">
        <SubmitButton
          pending={pending}
          pendingLabel="Guardando…"
          className={settingsAction}
        >
          Guardar nombre
        </SubmitButton>
      </SettingsFooter>
    </form>
  )
}
