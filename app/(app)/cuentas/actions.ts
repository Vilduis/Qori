"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { toFieldErrors } from "@/lib/auth/schemas"
import { accountSchema, type ActionState } from "@/lib/finance/schemas"
import { createClient } from "@/lib/supabase/server"

const idSchema = z.uuid()

function revalidate() {
  revalidatePath("/cuentas")
  revalidatePath("/movimientos")
  revalidatePath("/")
}

export async function saveAccount(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const id = formData.get("id")
  const parsed = accountSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    initial_balance: formData.get("initial_balance"),
  })

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = id
    ? await supabase
        .from("accounts")
        .update(parsed.data)
        .eq("id", idSchema.parse(id))
    : await supabase.from("accounts").insert(parsed.data)

  if (error) {
    if (error.code === "23505") {
      return {
        status: "error",
        fieldErrors: { name: "Ya tienes una cuenta con ese nombre." },
      }
    }
    console.error("[qori] saveAccount:", error.message)
    return {
      status: "error",
      message:
        "No pudimos guardar la cuenta. Inténtalo de nuevo en un momento.",
    }
  }

  revalidate()
  return {
    status: "success",
    message: id
      ? "Cuenta actualizada."
      : `Cuenta “${parsed.data.name}” creada.`,
    at: Date.now(),
  }
}

export async function setAccountArchived(
  id: string,
  archived: boolean
): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("accounts")
    .update({ archived })
    .eq("id", idSchema.parse(id))

  if (error) {
    console.error("[qori] setAccountArchived:", error.message)
    return { status: "error", message: "No pudimos actualizar la cuenta." }
  }
  revalidate()
  return {
    status: "success",
    message: archived ? "Cuenta archivada." : "Cuenta restaurada.",
    at: Date.now(),
  }
}

export async function deleteAccount(id: string): Promise<ActionState> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("accounts")
    .delete()
    .eq("id", idSchema.parse(id))

  if (error) {
    if (error.code === "23503") {
      return {
        status: "error",
        message:
          "Esta cuenta tiene movimientos, así que no se puede eliminar. Archívala para ocultarla sin perder tu historial.",
      }
    }
    console.error("[qori] deleteAccount:", error.message)
    return { status: "error", message: "No pudimos eliminar la cuenta." }
  }
  revalidate()
  return { status: "success", message: "Cuenta eliminada.", at: Date.now() }
}
