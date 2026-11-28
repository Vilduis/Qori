"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "sonner"

import { saveRecurring } from "@/app/(app)/recurrentes/actions"
import { Field, FormAlert, SubmitButton } from "@/components/auth/form-parts"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CATEGORY_KINDS } from "@/lib/finance/labels"
import {
  countMonthlyDates,
  dateWithYear,
  firstMonthlyDate,
  nthMonthlyDate,
  todayLima,
} from "@/lib/finance/month"
import {
  idleState,
  MAX_PAYMENTS,
  type RecurringDuration,
} from "@/lib/finance/schemas"
import type { CategoryKind } from "@/lib/supabase/database.types"

import { DateField } from "./date-field"
import { AmountField, ComboboxField, Segmented, SelectField } from "./fields"
import type { TransactionOptions } from "./transaction-dialog"
import { useFormAction, useOnSuccess } from "./use-form-action"

export type EditableRecurring = {
  id: string
  kind: CategoryKind
  amount: number
  account_id: string
  category_id: string
  day_of_month: number
  starts_on: string
  ends_on: string | null
  note: string | null
}

const DURATIONS: { value: RecurringDuration; label: string }[] = [
  { value: "none", label: "Sin fin" },
  { value: "count", label: "Por cuotas" },
  { value: "until", label: "Hasta fecha" },
]

function initialDuration(r?: EditableRecurring): {
  duration: RecurringDuration
  payments: string
} {
  if (!r?.ends_on) return { duration: "none", payments: "3" }
  const n = countMonthlyDates(r.starts_on, r.day_of_month, r.ends_on)
  return nthMonthlyDate(r.starts_on, r.day_of_month, Math.max(n, 1)) ===
    r.ends_on
    ? { duration: "count", payments: String(n) }
    : { duration: "until", payments: "3" }
}

const DAYS = Array.from({ length: 31 }, (_, i) => ({
  value: String(i + 1),
  label: `Día ${i + 1}`,
}))

export function RecurringDialog({
  open,
  onOpenChange,
  recurring,
  options,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  recurring?: EditableRecurring
  options: TransactionOptions
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {recurring ? "Editar recurrente" : "Nuevo recurrente"}
          </DialogTitle>
          <DialogDescription>
            {recurring
              ? "Los cambios se aplican a los próximos meses; lo ya registrado no cambia."
              : "Alquiler, suscripciones o tu sueldo: se registran solos cada mes."}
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
            para poder programar recurrentes.
          </p>
        ) : (
          <RecurringForm
            key={recurring?.id ?? "new"}
            recurring={recurring}
            options={options}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function RecurringForm({
  recurring,
  options,
  onDone,
}: {
  recurring?: EditableRecurring
  options: TransactionOptions
  onDone: () => void
}) {
  const [state, onSubmit, pending] = useFormAction(saveRecurring, idleState)
  const [kind, setKind] = React.useState<CategoryKind>(
    recurring?.kind ?? "expense"
  )
  const [accountId, setAccountId] = React.useState(
    recurring?.account_id ?? options.accounts[0]?.id ?? ""
  )
  const [categoryId, setCategoryId] = React.useState(
    recurring?.category_id ?? ""
  )
  const [day, setDay] = React.useState(
    String(recurring?.day_of_month ?? Number(todayLima().slice(8, 10)))
  )
  const [startsOn, setStartsOn] = React.useState(
    recurring?.starts_on ?? todayLima()
  )
  const initial = initialDuration(recurring)
  const [duration, setDuration] = React.useState<RecurringDuration>(
    initial.duration
  )
  const [payments, setPayments] = React.useState(initial.payments)
  const [endsOn, setEndsOn] = React.useState(recurring?.ends_on ?? "")
  const errors = state.fieldErrors ?? {}

  const validStart = /^\d{4}-\d{2}-\d{2}$/.test(startsOn)
  const firstPayment = validStart
    ? firstMonthlyDate(startsOn, Number(day))
    : null
  const paymentsN = Number(payments)
  const lastPayment =
    validStart &&
    Number.isInteger(paymentsN) &&
    paymentsN >= 1 &&
    paymentsN <= MAX_PAYMENTS
      ? nthMonthlyDate(startsOn, Number(day), paymentsN)
      : null

  const categoryOptions = options.categories
    .filter((c) => c.kind === kind)
    .map((c) => ({ value: c.id, label: c.name }))

  function changeKind(next: CategoryKind) {
    setKind(next)
    if (
      !options.categories.some((c) => c.id === categoryId && c.kind === next)
    ) {
      setCategoryId("")
    }
  }

  useOnSuccess(state, (s) => {
    toast.success(s.message)
    onDone()
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {recurring ? (
        <input type="hidden" name="id" value={recurring.id} />
      ) : null}
      {state.message && state.status === "error" ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <Segmented
        name="kind"
        legend="Tipo de recurrente"
        value={kind}
        onChange={changeKind}
        options={CATEGORY_KINDS}
      />

      <AmountField
        name="amount"
        label="Monto mensual"
        large
        placeholder="0.00"
        defaultValue={recurring ? recurring.amount.toFixed(2) : undefined}
        error={errors.amount}
        autoFocus
        required
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <ComboboxField
          key={kind}
          name="category_id"
          label="Categoría"
          value={categoryId}
          onValueChange={setCategoryId}
          emptyText="No hay categorías con ese nombre."
          options={categoryOptions}
          error={errors.category_id}
        />
        <SelectField
          name="account_id"
          label={kind === "income" ? "Entra a" : "Se paga con"}
          value={accountId}
          onValueChange={setAccountId}
          options={options.accounts.map((a) => ({
            value: a.id,
            label: a.name,
          }))}
          error={errors.account_id}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="day_of_month"
          label="Se registra el"
          value={day}
          onValueChange={setDay}
          options={DAYS}
          error={errors.day_of_month}
          hint={
            Number(day) > 28
              ? "En meses más cortos se registra el último día."
              : "Cada mes, ese día."
          }
        />
        <DateField
          name="starts_on"
          label="Desde"
          value={startsOn}
          onChange={setStartsOn}
          error={errors.starts_on}
          hint={
            firstPayment
              ? `Primer pago: ${dateWithYear(firstPayment)}. Si ya pasó, se registra al guardar.`
              : "Con una fecha pasada, se registran los meses que faltan."
          }
        />
      </div>

      <div className="grid gap-2">
        <p aria-hidden="true" className="text-sm leading-none font-medium">
          Duración
        </p>
        <Segmented
          name="duration"
          legend="Duración"
          value={duration}
          onChange={setDuration}
          options={DURATIONS}
        />
        {duration === "count" ? (
          <Field
            name="payments"
            label="Número de cuotas"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_PAYMENTS}
            value={payments}
            onChange={(e) => setPayments(e.target.value)}
            error={errors.payments}
            hint={
              lastPayment
                ? `Último pago: ${dateWithYear(lastPayment)}. Después se detiene solo.`
                : "Por ejemplo, 3 cuotas de un préstamo."
            }
          />
        ) : duration === "until" ? (
          <DateField
            name="ends_on"
            label="Último pago"
            value={endsOn}
            onChange={setEndsOn}
            min={firstPayment ?? undefined}
            error={errors.ends_on}
            hint="Se registra hasta esa fecha, incluida."
          />
        ) : (
          <p className="text-[0.8125rem] text-muted-foreground">
            Se repite cada mes hasta que lo pauses o lo elimines. Ideal para
            suscripciones o el alquiler.
          </p>
        )}
      </div>

      <Field
        name="note"
        label="Nombre o nota"
        placeholder={
          kind === "income" ? "Sueldo" : "Alquiler, Netflix, gimnasio…"
        }
        defaultValue={recurring?.note ?? undefined}
        maxLength={140}
        autoComplete="off"
        error={errors.note}
        hint="Aparece en cada movimiento que se registre."
      />

      <div className="pt-1">
        <SubmitButton pending={pending} pendingLabel="Guardando…">
          {recurring ? "Guardar cambios" : "Crear recurrente"}
        </SubmitButton>
      </div>
    </form>
  )
}
