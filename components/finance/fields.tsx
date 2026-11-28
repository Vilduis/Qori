"use client"

import * as React from "react"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export const controlClass =
  "h-11 w-full min-w-0 rounded-xl border border-input bg-card px-3.5 text-[0.9375rem] text-foreground outline-none transition-[color,box-shadow,border-color] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/20"

function useFieldIds(name: string, error?: string, hint?: string) {
  const id = `f-${name}`
  return {
    id,
    describedBy: error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
}

function Note({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error)
    return (
      <p id={`${id}-error`} className="text-[0.8125rem] text-destructive">
        {error}
      </p>
    )
  if (hint)
    return (
      <p id={`${id}-hint`} className="text-[0.8125rem] text-muted-foreground">
        {hint}
      </p>
    )
  return null
}

export type Option = { value: string; label: string }

/** Clases compartidas por los desplegables de Qori (Select y Combobox). */
export const popupClass =
  "w-auto min-w-(--anchor-width) max-w-[min(20rem,var(--available-width))] rounded-xl bg-popover p-1 text-popover-foreground shadow-float ring-1 ring-foreground/5"
export const itemClass =
  "min-h-9 rounded-lg py-2 pr-8 pl-2.5 text-[0.9375rem] focus:bg-muted data-highlighted:bg-muted [&_svg]:text-gold-deep"

/** Select de shadcn (Base UI) con etiqueta, error y pista. */
export function SelectField({
  name,
  label,
  error,
  hint,
  options,
  placeholder = "Elige una opción",
  value,
  onValueChange,
  className,
}: {
  name: string
  label: string
  error?: string
  hint?: string
  options: Option[]
  placeholder?: string
  value: string
  onValueChange: (value: string) => void
  className?: string
}) {
  const { id, describedBy } = useFieldIds(name, error, hint)
  return (
    <div className="grid content-start gap-2">
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
      </Label>
      <Select
        name={name}
        items={options}
        value={value || null}
        onValueChange={(v) => onValueChange((v as string | null) ?? "")}
      >
        <SelectTrigger
          id={id}
          aria-labelledby={`${id}-label`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlClass, "w-full justify-between pr-3 data-[size=default]:h-11", className)}
        >
          <SelectValue placeholder={placeholder} className="truncate" />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className={popupClass}>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} className={itemClass}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Note id={id} error={error} hint={hint} />
    </div>
  )
}

/** Combobox de shadcn (Base UI) con búsqueda, para listas largas. */
export function ComboboxField({
  name,
  label,
  error,
  hint,
  options,
  placeholder = "Busca o elige…",
  emptyText = "No hay coincidencias.",
  value,
  onValueChange,
}: {
  name: string
  label: string
  error?: string
  hint?: string
  options: Option[]
  placeholder?: string
  emptyText?: string
  value: string
  onValueChange: (value: string) => void
}) {
  const { id, describedBy } = useFieldIds(name, error, hint)
  const selected = options.find((o) => o.value === value) ?? null
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Combobox
        name={name}
        items={options}
        value={selected}
        onValueChange={(v) => onValueChange((v as Option | null)?.value ?? "")}
        isItemEqualToValue={(a: Option, b: Option) => a.value === b.value}
        autoHighlight
      >
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-xl border-input bg-card text-[0.9375rem] shadow-none has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:bg-input/20 [&_input]:px-3.5 [&_input]:text-[0.9375rem]"
          )}
        />
        <ComboboxContent className={popupClass}>
          <ComboboxEmpty className="py-3">{emptyText}</ComboboxEmpty>
          <ComboboxList className="p-0">
            {(item: Option) => (
              <ComboboxItem key={item.value} value={item} className={itemClass}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Note id={id} error={error} hint={hint} />
    </div>
  )
}

type AmountFieldProps = Omit<React.ComponentProps<"input">, "id" | "name" | "size"> & {
  name: string
  label: string
  error?: string
  hint?: string
  large?: boolean
}

export function AmountField({
  name,
  label,
  error,
  hint,
  large: lg = false,
  className,
  ...props
}: AmountFieldProps) {
  const { id, describedBy } = useFieldIds(name, error, hint)
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-medium text-muted-foreground",
            lg ? "text-xl" : "text-[0.9375rem]"
          )}
        >
          S/
        </span>
        <input
          id={id}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlClass,
            "tabular-nums",
            lg
              ? "h-14 pl-12 text-[1.75rem] font-semibold tracking-[-0.02em]"
              : "pl-10",
            className
          )}
          {...props}
        />
      </div>
      <Note id={id} error={error} hint={hint} />
    </div>
  )
}

/** Selector segmentado accesible (grupo de radios). */
export function Segmented<T extends string>({
  name,
  legend,
  value,
  onChange,
  options,
}: {
  name: string
  legend: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "relative grid h-9 cursor-pointer place-items-center rounded-lg text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              value === o.value
                ? "bg-card text-foreground shadow-panel"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
