"use client"

import * as React from "react"
import { toast } from "sonner"

import { saveBudget, saveCategory } from "@/app/(app)/categorias/actions"
import { WithTooltip } from "@/components/app/icon-action"
import { Field, FormAlert, SubmitButton } from "@/components/auth/form-parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  CATEGORY_ICONS,
  CATEGORY_KINDS,
  type CategoryIconName,
} from "@/lib/finance/labels"
import { monthLabel } from "@/lib/finance/month"
import { idleState } from "@/lib/finance/schemas"
import { formatPEN } from "@/lib/format"
import type { CategoryKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

import { categoryIcons } from "./category-icon"
import { AmountField, Segmented } from "./fields"
import { useFormAction, useOnSuccess } from "./use-form-action"

export type EditableCategory = {
  id: string
  name: string
  kind: CategoryKind
  icon: string
}

export function CategoryDialog({
  open,
  onOpenChange,
  category,
  defaultKind = "expense",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: EditableCategory
  defaultKind?: CategoryKind
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar categoría" : "Nueva categoría"}
          </DialogTitle>
          <DialogDescription>
            {category
              ? "El cambio se ve también en los movimientos que ya registraste."
              : "Agrupa tus movimientos para saber a dónde se va tu plata."}
          </DialogDescription>
        </DialogHeader>
        <CategoryForm
          key={category?.id ?? `new-${defaultKind}`}
          category={category}
          defaultKind={defaultKind}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function CategoryForm({
  category,
  defaultKind,
  onDone,
}: {
  category?: EditableCategory
  defaultKind: CategoryKind
  onDone: () => void
}) {
  const [state, onSubmit, pending] = useFormAction(saveCategory, idleState)
  const [kind, setKind] = React.useState<CategoryKind>(
    category?.kind ?? defaultKind
  )
  const initialIcon = CATEGORY_ICONS.some((i) => i.value === category?.icon)
    ? (category!.icon as CategoryIconName)
    : kind === "income"
      ? "circle-plus"
      : "circle-ellipsis"
  const [icon, setIcon] = React.useState<CategoryIconName>(initialIcon)
  const errors = state.fieldErrors ?? {}

  useOnSuccess(state, (s) => {
    toast.success(s.message)
    onDone()
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      {state.message && state.status === "error" ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      {category ? (
        <input type="hidden" name="kind" value={category.kind} />
      ) : (
        <Segmented
          name="kind"
          legend="Tipo de categoría"
          value={kind}
          onChange={setKind}
          options={CATEGORY_KINDS}
        />
      )}

      <Field
        name="name"
        label="Nombre"
        placeholder={
          kind === "income"
            ? "Alquiler de cuarto, ventas…"
            : "Mascotas, gimnasio…"
        }
        defaultValue={category?.name}
        error={errors.name}
        maxLength={40}
        autoComplete="off"
        autoFocus
        required
      />

      <IconPicker
        value={icon}
        onChange={setIcon}
        kind={kind}
        error={errors.icon}
      />

      <div className="pt-1">
        <SubmitButton pending={pending} pendingLabel="Guardando…">
          {category ? "Guardar cambios" : "Crear categoría"}
        </SubmitButton>
      </div>
    </form>
  )
}

function IconPicker({
  value,
  onChange,
  kind,
  error,
}: {
  value: CategoryIconName
  onChange: (v: CategoryIconName) => void
  kind: CategoryKind
  error?: string
}) {
  return (
    <fieldset aria-describedby={error ? "f-icon-error" : undefined}>
      <legend className="mb-2 text-sm leading-none font-medium">Icono</legend>
      <div className="grid grid-cols-8 gap-1.5">
        {CATEGORY_ICONS.map(({ value: name, label }) => {
          const Icon = categoryIcons[name]
          const checked = value === name
          return (
            <WithTooltip key={name} label={label}>
              <label
                className={cn(
                  "relative grid aspect-square cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  checked &&
                    (kind === "income"
                      ? "bg-income/12 text-income ring-1 ring-income/40 hover:bg-income/12 hover:text-income"
                      : "bg-gold-soft text-gold-ink ring-1 ring-gold-deep/40 hover:bg-gold-soft hover:text-gold-ink dark:text-gold dark:hover:text-gold")
                )}
              >
                <input
                  type="radio"
                  name="icon"
                  value={name}
                  checked={checked}
                  onChange={() => onChange(name)}
                  className="sr-only"
                  aria-label={label}
                />
                <Icon
                  className="size-[18px]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </label>
            </WithTooltip>
          )
        })}
      </div>
      {error ? (
        <p id="f-icon-error" className="mt-2 text-[0.8125rem] text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

export type BudgetTarget = {
  categoryId: string
  name: string
  budget: number | null
  spent: number
}

export function BudgetDialog({
  open,
  onOpenChange,
  target,
  month,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: BudgetTarget
  month: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Presupuesto de {target.name}</DialogTitle>
          <DialogDescription>
            Rige desde {monthLabel(month)} y los meses siguientes, hasta que lo
            cambies. Te avisamos al llegar al 85 %.
          </DialogDescription>
        </DialogHeader>
        <BudgetForm
          key={`${target.categoryId}-${month}-${open}`}
          target={target}
          month={month}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function BudgetForm({
  target,
  month,
  onDone,
}: {
  target: BudgetTarget
  month: string
  onDone: () => void
}) {
  const [state, onSubmit, pending] = useFormAction(saveBudget, idleState)
  const formRef = React.useRef<HTMLFormElement>(null)
  const errors = state.fieldErrors ?? {}

  useOnSuccess(state, (s) => {
    toast.success(s.message)
    onDone()
  })

  function clearLimit() {
    const form = formRef.current
    if (!form) return
    ;(form.elements.namedItem("amount") as HTMLInputElement).value = ""
    form.requestSubmit()
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5">
      <input type="hidden" name="category_id" value={target.categoryId} />
      <input type="hidden" name="month" value={month} />
      {state.message && state.status === "error" ? (
        <FormAlert tone="error">{state.message}</FormAlert>
      ) : null}

      <AmountField
        name="amount"
        label="Límite mensual"
        large
        placeholder="0.00"
        defaultValue={target.budget ? target.budget.toFixed(2) : undefined}
        hint={
          target.spent > 0
            ? `Este mes llevas ${formatPEN(target.spent)} en ${target.name}.`
            : "Déjalo vacío para no tener límite."
        }
        error={errors.amount}
        autoFocus
      />

      <div className="grid gap-2 pt-1 sm:grid-cols-2">
        <div className={target.budget ? "sm:order-2" : "sm:col-span-2"}>
          <SubmitButton pending={pending} pendingLabel="Guardando…">
            Guardar límite
          </SubmitButton>
        </div>
        {target.budget ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={clearLimit}
            className="h-11 rounded-xl text-[0.9375rem] font-medium sm:order-1"
          >
            Quitar límite
          </Button>
        ) : null}
      </div>
    </form>
  )
}
