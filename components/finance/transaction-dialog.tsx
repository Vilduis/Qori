"use client"

import * as React from "react"
import Link from "next/link"
import { CalendarClock } from "lucide-react"
import { toast } from "sonner"

import { saveTransaction } from "@/app/(app)/movimientos/actions"
import { Field, FormAlert, SubmitButton } from "@/components/auth/form-parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { TRANSACTION_KINDS } from "@/lib/finance/labels"
import { dateWithYear, todayLima } from "@/lib/finance/month"
import { idleState } from "@/lib/finance/schemas"
import type {
  AccountType,
  CategoryKind,
  TransactionKind,
} from "@/lib/supabase/database.types"

import { DateField } from "./date-field"
import { AmountField, ComboboxField, Segmented, SelectField } from "./fields"
import { useFormAction, useOnSuccess } from "./use-form-action"

export type AccountOption = { id: string; name: string; type: AccountType }
export type CategoryOption = { id: string; name: string; kind: CategoryKind }

export type EditableTransaction = {
  id: string
  kind: TransactionKind
  amount: number
  account_id: string
  transfer_account_id: string | null
  category_id: string | null
  occurred_on: string
  note: string | null
}

export type TransactionOptions = {
  accounts: AccountOption[]
  categories: CategoryOption[]
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
  options,
  defaultAccountId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: EditableTransaction
  options: TransactionOptions
  defaultAccountId?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar movimiento" : "Nuevo movimiento"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Registra un gasto, un ingreso o una transferencia entre tus cuentas.
          </DialogDescription>
        </DialogHeader>
        {options.accounts.length === 0 ? (
          <p className="text-[0.9375rem] text-muted-foreground">
            Primero crea una cuenta en{" "}
            <Link
              href="/cuentas"
              className="font-medium text-foreground underline"
            >
              Cuentas
            </Link>{" "}
            para poder registrar movimientos.
          </p>
        ) : (
          <TransactionForm
            key={transaction?.id ?? "new"}
            transaction={transaction}
            options={options}
            defaultAccountId={defaultAccountId}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function TransactionForm({
  transaction,
  options,
  defaultAccountId,
  onDone,
}: {
  transaction?: EditableTransaction
  options: TransactionOptions
  defaultAccountId?: string
  onDone: () => void
}) {
  const [state, onSubmit, pending] = useFormAction(saveTransaction, idleState)
  const formRef = React.useRef<HTMLFormElement>(null)
  const keepOpen = React.useRef(false)

  const [date, setDate] = React.useState(
    transaction?.occurred_on ?? todayLima()
  )
  const scheduled = /^\d{4}-\d{2}-\d{2}$/.test(date) && date > todayLima()
  const [kind, setKind] = React.useState<TransactionKind>(
    transaction?.kind ?? "expense"
  )
  const firstAccount =
    (defaultAccountId &&
      options.accounts.some((a) => a.id === defaultAccountId) &&
      defaultAccountId) ||
    options.accounts[0]?.id ||
    ""
  const [accountId, setAccountId] = React.useState(
    transaction?.account_id ?? firstAccount
  )
  const [categoryId, setCategoryId] = React.useState(
    transaction?.category_id ?? ""
  )
  const [toAccountId, setToAccountId] = React.useState(
    transaction?.transfer_account_id ?? ""
  )

  const errors = state.fieldErrors ?? {}
  const categories = options.categories.filter((c) => c.kind === kind)
  const accountOptions = options.accounts.map((a) => ({
    value: a.id,
    label: a.name,
  }))

  function changeKind(next: TransactionKind) {
    setKind(next)
    if (
      !options.categories.some((c) => c.id === categoryId && c.kind === next)
    ) {
      setCategoryId("")
    }
  }

  useOnSuccess(state, (s) => {
    toast.success(s.message)
    if (keepOpen.current && formRef.current) {
      const form = formRef.current
      ;(form.elements.namedItem("amount") as HTMLInputElement).value = ""
      ;(form.elements.namedItem("note") as HTMLInputElement).value = ""
      ;(form.elements.namedItem("amount") as HTMLInputElement).focus()
    } else {
      onDone()
    }
  })

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5">
      {transaction ? (
        <input type="hidden" name="id" value={transaction.id} />
      ) : null}
      {state.message && state.status === "error" ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <Segmented
        name="kind"
        legend="Tipo de movimiento"
        value={kind}
        onChange={changeKind}
        options={TRANSACTION_KINDS}
      />

      <AmountField
        name="amount"
        label="Monto"
        large
        placeholder="0.00"
        defaultValue={transaction ? transaction.amount.toFixed(2) : undefined}
        error={errors.amount}
        autoFocus
        required
      />

      {kind === "transfer" ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            name="account_id"
            label="Desde"
            value={accountId}
            onValueChange={setAccountId}
            options={accountOptions}
            error={errors.account_id}
          />
          <SelectField
            name="transfer_account_id"
            label="Hacia"
            value={toAccountId}
            onValueChange={setToAccountId}
            placeholder="Elige la cuenta"
            options={accountOptions.filter((a) => a.value !== accountId)}
            error={errors.transfer_account_id}
            hint="Por ejemplo, pagar la tarjeta desde el banco."
          />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <ComboboxField
            key={kind}
            name="category_id"
            label="Categoría"
            value={categoryId}
            onValueChange={setCategoryId}
            placeholder="Busca o elige…"
            emptyText="No hay categorías con ese nombre."
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.category_id}
          />
          <SelectField
            name="account_id"
            label={kind === "income" ? "Entra a" : "Pagado con"}
            value={accountId}
            onValueChange={setAccountId}
            options={accountOptions}
            error={errors.account_id}
          />
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <DateField
          name="occurred_on"
          label="Fecha"
          value={date}
          onChange={setDate}
          error={errors.occurred_on}
        />
        <Field
          name="note"
          label="Nota"
          placeholder={
            kind === "income"
              ? "Sueldo de noviembre"
              : kind === "transfer"
                ? "Pago de tarjeta"
                : "Plaza Vea, almuerzo…"
          }
          defaultValue={transaction?.note ?? undefined}
          maxLength={140}
          autoComplete="off"
          error={errors.note}
        />
      </div>

      {scheduled ? (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl bg-gold-soft px-3.5 py-3 text-[0.875rem] text-gold-ink dark:text-gold"
        >
          <CalendarClock
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>
            Se guardará como{" "}
            <strong className="font-semibold">programado</strong>: no afecta tu
            saldo ni tus presupuestos hasta el {dateWithYear(date)}.
          </span>
        </p>
      ) : null}

      <div className="grid gap-2 pt-1 sm:grid-cols-2">
        <div
          className={transaction ? "sm:col-start-2" : "sm:order-2"}
          onClickCapture={() => (keepOpen.current = false)}
        >
          <SubmitButton pending={pending} pendingLabel="Guardando…">
            {transaction ? "Guardar cambios" : "Guardar"}
          </SubmitButton>
        </div>
        {!transaction ? (
          <Button
            type="submit"
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={() => (keepOpen.current = true)}
            className="h-11 rounded-xl text-[0.9375rem] font-medium sm:order-1"
          >
            Guardar y registrar otro
          </Button>
        ) : null}
      </div>
    </form>
  )
}
