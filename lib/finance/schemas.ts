import { z } from "zod"

/**
 * Convierte lo que escribe la persona en un monto: acepta "1234.5", "1,234.50",
 * "1234,50" y "S/ 1 234.50". Devuelve NaN si no es un número.
 */
export function parseAmount(raw: unknown): number {
  if (typeof raw === "number") return raw
  if (typeof raw !== "string") return Number.NaN
  let s = raw.replace(/s\/|\s| /gi, "").trim()
  if (!s) return Number.NaN
  const lastComma = s.lastIndexOf(",")
  const lastDot = s.lastIndexOf(".")
  if (lastComma > -1 && lastDot > -1) {
    // El último separador es el decimal; el otro, de miles.
    s = lastComma > lastDot
      ? s.replace(/\./g, "").replace(",", ".")
      : s.replace(/,/g, "")
  } else if (lastComma > -1) {
    // "1234,50" → decimal; "1,234" → miles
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
      .refine((n) => !Number.isNaN(n), "Escribe un monto válido, por ejemplo 25.50.")
      .refine((n) => n > 0, "El monto debe ser mayor que cero.")
      .refine((n) => n < 10_000_000_000, "Ese monto es demasiado grande.")
  )

const anyAmount = z
  .unknown()
  .transform((v) => (v === "" || v == null ? 0 : parseAmount(v)))
  .pipe(
    z
      .number()
      .refine((n) => !Number.isNaN(n), "Escribe un monto válido, por ejemplo 1500 o -250.50.")
      .refine((n) => Math.abs(n) < 10_000_000_000, "Ese monto es demasiado grande.")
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
  type: z.enum(["cash", "bank", "credit_card", "wallet"], "Elige el tipo de cuenta."),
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

export type ActionState = {
  status: "idle" | "error" | "success"
  message?: string
  fieldErrors?: Partial<Record<string, string>>
  /** Cambia en cada éxito para que el cliente reaccione. */
  at?: number
}

export const idleState: ActionState = { status: "idle" }
