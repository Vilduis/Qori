import { z } from "zod"

import { CATEGORY_ICON_NAMES } from "./labels"
import { firstMonthlyDate, nthMonthlyDate } from "./month"

export function parseAmount(raw: unknown): number {
  if (typeof raw === "number") return raw
  if (typeof raw !== "string") return Number.NaN
  let s = raw.replace(/s\/|\s| /gi, "").trim()
  if (!s) return Number.NaN
  const lastComma = s.lastIndexOf(",")
  const lastDot = s.lastIndexOf(".")
  if (lastComma > -1 && lastDot > -1) {
    s =
      lastComma > lastDot
        ? s.replace(/\./g, "").replace(",", ".")
        : s.replace(/,/g, "")
  } else if (lastComma > -1) {
    s = /,\d{1,2}$/.test(s) ? s.replace(",", ".") : s.replace(/,/g, "")
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return Number.NaN
  return Math.round(Number(s) * 100) / 100
}

const uuid = z.uuid("Elige una opción de la lista.")

const positiveAmount = z
  .unknown()
  .refine((v) => typeof v === "string" && v.trim() !== "", "Escribe el monto.")
  .transform(parseAmount)
  .pipe(
    z
      .number("Escribe un monto válido, por ejemplo 25.50.")
      .refine(
        (n) => !Number.isNaN(n),
        "Escribe un monto válido, por ejemplo 25.50."
      )
      .refine((n) => n > 0, "El monto debe ser mayor que cero.")
      .refine((n) => n < 10_000_000_000, "Ese monto es demasiado grande.")
  )

const anyAmount = z
  .unknown()
  .transform((v) => (v === "" || v == null ? 0 : parseAmount(v)))
  .pipe(
    z
      .number()
      .refine(
        (n) => !Number.isNaN(n),
        "Escribe un monto válido, por ejemplo 1500 o -250.50."
      )
      .refine(
        (n) => Math.abs(n) < 10_000_000_000,
        "Ese monto es demasiado grande."
      )
  )

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha válida.")

const note = z
  .string()
  .trim()
  .max(140, "Usa como máximo 140 caracteres.")
  .transform((v) => (v ? v : null))

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ponle un nombre a la cuenta.")
    .max(60, "Usa como máximo 60 caracteres."),
  type: z.enum(
    ["cash", "bank", "credit_card", "wallet"],
    "Elige el tipo de cuenta."
  ),
  initial_balance: anyAmount,
})

export const transactionSchema = z
  .object({
    kind: z.enum(["income", "expense", "transfer"]),
    amount: positiveAmount,
    account_id: uuid,
    transfer_account_id: z.string().optional(),
    category_id: z.string().optional(),
    occurred_on: isoDate,
    note,
  })
  .superRefine((d, ctx) => {
    if (d.kind === "transfer") {
      if (!d.transfer_account_id) {
        ctx.addIssue({
          code: "custom",
          path: ["transfer_account_id"],
          message: "Elige la cuenta de destino.",
        })
      } else if (d.transfer_account_id === d.account_id) {
        ctx.addIssue({
          code: "custom",
          path: ["transfer_account_id"],
          message: "La cuenta de destino debe ser distinta de la de origen.",
        })
      }
    } else if (!d.category_id) {
      ctx.addIssue({
        code: "custom",
        path: ["category_id"],
        message: "Elige una categoría.",
      })
    }
  })
  .transform((d) => ({
    kind: d.kind,
    amount: d.amount,
    account_id: d.account_id,
    transfer_account_id: d.kind === "transfer" ? d.transfer_account_id! : null,
    category_id: d.kind === "transfer" ? null : d.category_id!,
    occurred_on: d.occurred_on,
    note: d.note,
  }))

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ponle un nombre a la categoría.")
    .max(40, "Usa como máximo 40 caracteres."),
  kind: z.enum(["income", "expense"], "Elige si es de gasto o de ingreso."),
  icon: z.enum(CATEGORY_ICON_NAMES, "Elige un icono."),
})

export const budgetSchema = z.object({
  category_id: uuid,
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Mes no válido."),
  amount: anyAmount.pipe(
    z.number().refine((n) => n >= 0, "El límite no puede ser negativo.")
  ),
})

export const RECURRING_DURATIONS = ["none", "count", "until"] as const
export type RecurringDuration = (typeof RECURRING_DURATIONS)[number]

export const MAX_PAYMENTS = 120

export const recurringSchema = z
  .object({
    kind: z.enum(["income", "expense"], "Elige si es gasto o ingreso."),
    amount: positiveAmount,
    account_id: uuid,
    category_id: z.uuid("Elige una categoría."),
    day_of_month: z.coerce
      .number("Elige el día del mes.")
      .int("Elige el día del mes.")
      .min(1, "Elige un día entre 1 y 31.")
      .max(31, "Elige un día entre 1 y 31."),
    starts_on: isoDate,
    note,
    duration: z.enum(RECURRING_DURATIONS).default("none"),
    payments: z.string().optional(),
    ends_on: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.duration === "count") {
      const n = Number(d.payments)
      if (!Number.isInteger(n) || n < 1 || n > MAX_PAYMENTS) {
        ctx.addIssue({
          code: "custom",
          path: ["payments"],
          message: `Escribe cuántos pagos son, entre 1 y ${MAX_PAYMENTS}.`,
        })
      }
    } else if (d.duration === "until") {
      if (!d.ends_on || !/^\d{4}-\d{2}-\d{2}$/.test(d.ends_on)) {
        ctx.addIssue({
          code: "custom",
          path: ["ends_on"],
          message: "Elige la fecha del último pago.",
        })
      } else if (d.ends_on < firstMonthlyDate(d.starts_on, d.day_of_month)) {
        ctx.addIssue({
          code: "custom",
          path: ["ends_on"],
          message: "Debe ser igual o posterior a la fecha del primer pago.",
        })
      }
    }
  })
  .transform(({ duration, payments, ends_on, ...d }) => ({
    ...d,
    ends_on:
      duration === "count"
        ? nthMonthlyDate(d.starts_on, d.day_of_month, Number(payments))
        : duration === "until"
          ? ends_on!
          : null,
  }))

export type ActionState = {
  status: "idle" | "error" | "success"
  message?: string
  fieldErrors?: Partial<Record<string, string>>
  at?: number
}

export const idleState: ActionState = { status: "idle" }
