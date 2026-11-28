"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { toFieldErrors } from "@/lib/auth/schemas"
import { transactionSchema, type ActionState } from "@/lib/finance/schemas"
import { dateWithYear, todayLima } from "@/lib/finance/month"
import { createClient } from "@/lib/supabase/server"

const idSchema = z.uuid()

function revalidate() {
  revalidatePath("/movimientos")
  revalidatePath("/cuentas")
  revalidatePath("/")
}

export async function saveTransaction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const id = formData.get("id")
  const parsed = transactionSchema.safeParse({
    kind: formData.get("kind"),
    amount: formData.get("amount"),
    account_id: formData.get("account_id"),
    transfer_account_id: formData.get("transfer_account_id") || undefined,
    category_id: formData.get("category_id") || undefined,
    occurred_on: formData.get("occurred_on"),
    note: formData.get("note") ?? "",
  })

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = id
    ? await supabase
        .from("transactions")
        .update(parsed.data)
        .eq("id", idSchema.parse(id))
    : await supabase.from("transactions").insert(parsed.data)

  if (error) {
    console.error("[qori] saveTransaction:", error.code, error.message)
    if (error.code === "23503") {
      return {
        status: "error",
        message:
          "La cuenta o la categoría elegida ya no está disponible. Recarga la página y vuelve a elegirla.",
      }
    }
    return {
      status: "error",
      message:
        "No pudimos guardar el movimiento. Inténtalo de nuevo en un momento.",
    }
  }

  revalidate()
  return {
    status: "success",
    message:
      parsed.data.occurred_on > todayLima()
        ? `Programado para el ${dateWithYear(parsed.data.occurred_on)}. No afecta tu saldo hasta ese día.`
        : id
          ? "Movimiento actualizado."
          : "Movimiento registrado.",
    at: Date.now(),
  }
}

export async function deleteTransaction(id: string): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", idSchema.parse(id))

  if (error) {
    console.error("[qori] deleteTransaction:", error.message)
    return { status: "error", message: "No pudimos eliminar el movimiento." }
  }
  revalidate()
  return { status: "success", message: "Movimiento eliminado.", at: Date.now() }
}
