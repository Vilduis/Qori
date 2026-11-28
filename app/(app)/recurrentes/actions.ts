"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { toFieldErrors } from "@/lib/auth/schemas"
import { getSessionUser } from "@/lib/auth/session"
import { recurringSchema, type ActionState } from "@/lib/finance/schemas"
import { createClient } from "@/lib/supabase/server"

const idSchema = z.uuid()

const SESSION_EXPIRED: ActionState = {
  status: "error",
  message: "Tu sesión terminó. Vuelve a iniciar sesión e inténtalo otra vez.",
}

function revalidate() {
  revalidatePath("/recurrentes")
  revalidatePath("/movimientos")
  revalidatePath("/cuentas")
  revalidatePath("/categorias")
  revalidatePath("/")
}

async function runDue(): Promise<number> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("process_my_recurring")
  if (error) {
    console.error("[qori] process_my_recurring:", error.message)
    return 0
  }
  return data ?? 0
}

function registeredNote(count: number) {
  if (count <= 0) return ""
  return count === 1
    ? " Se registró 1 movimiento que ya tocaba."
    : ` Se registraron ${count} movimientos que ya tocaban.`
}

export async function saveRecurring(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const id = formData.get("id")
  const parsed = recurringSchema.safeParse({
    kind: formData.get("kind"),
    amount: formData.get("amount"),
    account_id: formData.get("account_id"),
    category_id: formData.get("category_id"),
    day_of_month: formData.get("day_of_month"),
    starts_on: formData.get("starts_on"),
    note: formData.get("note") ?? "",
    duration: formData.get("duration") ?? "none",
    payments: formData.get("payments") ?? undefined,
    ends_on: formData.get("ends_on") ?? undefined,
  })
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = id
    ? await supabase
        .from("recurring_transactions")
        .update(parsed.data)
        .eq("id", idSchema.parse(id))
    : await supabase.from("recurring_transactions").insert(parsed.data)

  if (error) {
    console.error("[qori] saveRecurring:", error.code, error.message)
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
        "No pudimos guardar el recurrente. Inténtalo de nuevo en un momento.",
    }
  }

  const count = await runDue()
  revalidate()
  return {
    status: "success",
    message:
      (id ? "Recurrente actualizado." : "Recurrente creado.") +
      registeredNote(count),
    at: Date.now(),
  }
}

export async function setRecurringActive(
  id: string,
  active: boolean
): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const supabase = await createClient()
  const { error } = await supabase
    .from("recurring_transactions")
    .update({ active })
    .eq("id", idSchema.parse(id))

  if (error) {
    console.error("[qori] setRecurringActive:", error.message)
    return {
      status: "error",
      message: "No pudimos actualizar el recurrente. Inténtalo de nuevo.",
    }
  }

  const count = active ? await runDue() : 0
  revalidate()
  return {
    status: "success",
    message: active
      ? "Recurrente reanudado." + registeredNote(count)
      : "Recurrente en pausa. No se registrará hasta que lo reanudes.",
    at: Date.now(),
  }
}

export async function deleteRecurring(id: string): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const supabase = await createClient()
  const { error } = await supabase
    .from("recurring_transactions")
    .delete()
    .eq("id", idSchema.parse(id))

  if (error) {
    console.error("[qori] deleteRecurring:", error.message)
    return {
      status: "error",
      message: "No pudimos eliminar el recurrente. Inténtalo de nuevo.",
    }
  }
  revalidate()
  return {
    status: "success",
    message:
      "Recurrente eliminado. Los movimientos ya registrados se conservan.",
    at: Date.now(),
  }
}
