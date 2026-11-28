"use client"

import * as React from "react"
import { toast } from "sonner"

import { saveAccount } from "@/app/(app)/cuentas/actions"
import { Field, FormAlert, SubmitButton } from "@/components/auth/form-parts"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ACCOUNT_TYPES } from "@/lib/finance/labels"
import { idleState } from "@/lib/finance/schemas"
import type { AccountType } from "@/lib/supabase/database.types"

import { AmountField, SelectField } from "./fields"
import { useFormAction, useOnSuccess } from "./use-form-action"

export type EditableAccount = {
  account_id: string
  name: string
  type: AccountType
  initial_balance: number
}

export function AccountDialog({
  open,
  onOpenChange,
  account,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  account?: EditableAccount
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{account ? "Editar cuenta" : "Nueva cuenta"}</DialogTitle>
          <DialogDescription>
            {account
              ? "El saldo actual se recalcula con el saldo inicial y tus movimientos."
              : "Registra dónde tienes tu dinero: efectivo, banco, tarjeta o Yape."}
          </DialogDescription>
        </DialogHeader>
        {/* key: formulario nuevo cada vez que se abre */}
        <AccountForm
          key={account?.account_id ?? "new"}
          account={account}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function AccountForm({
  account,
  onDone,
}: {
  account?: EditableAccount
  onDone: () => void
}) {
  const [state, onSubmit, pending] = useFormAction(saveAccount, idleState)
  const [type, setType] = React.useState<AccountType>(account?.type ?? "bank")
  const errors = state.fieldErrors ?? {}
  const typeHint = ACCOUNT_TYPES.find((t) => t.value === type)?.hint

  useOnSuccess(state, (s) => {
    toast.success(s.message)
    onDone()
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {account ? (
        <input type="hidden" name="id" value={account.account_id} />
      ) : null}
      {state.message && state.status === "error" ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <Field
        name="name"
        label="Nombre"
        placeholder="BCP ahorros, Yape, Visa…"
        defaultValue={account?.name}
        error={errors.name}
        maxLength={60}
        autoFocus
        required
      />

      <SelectField
        name="type"
        label="Tipo"
        value={type}
        onValueChange={(v) => setType(v as AccountType)}
        options={ACCOUNT_TYPES.map((t) => ({ value: t.value, label: t.label }))}
        hint={typeHint}
        error={errors.type}
      />

      <AmountField
        name="initial_balance"
        label="Saldo inicial"
        placeholder="0.00"
        defaultValue={
          account ? account.initial_balance.toFixed(2) : undefined
        }
        hint={
          type === "credit_card"
            ? "Si ya debes algo, escríbelo en negativo, por ejemplo -350.00."
            : "Lo que tenía la cuenta antes de empezar a usar Qori."
        }
        error={errors.initial_balance}
      />

      <div className="pt-1">
        <SubmitButton pending={pending} pendingLabel="Guardando…">
          {account ? "Guardar cambios" : "Crear cuenta"}
        </SubmitButton>
      </div>
    </form>
  )
}
