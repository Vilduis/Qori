"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { toFieldErrors } from "@/lib/auth/schemas"
import { getSessionUser } from "@/lib/auth/session"
import { monthLabel } from "@/lib/finance/month"
import {
  budgetSchema,
  categorySchema,
  type ActionState,
} from "@/lib/finance/schemas"
import { createClient } from "@/lib/supabase/server"
import { formatPEN } from "@/lib/format"

const idSchema = z.uuid()

const SESSION_EXPIRED: ActionState = {
  status: "error",
  message: "Tu sesión terminó. Vuelve a iniciar sesión e inténtalo otra vez.",
}

function revalidate() {
  revalidatePath("/categorias")
  revalidatePath("/movimientos")
  revalidatePath("/recurrentes")
  revalidatePath("/")
}

export async function saveCategory(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const id = formData.get("id")
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    kind: formData.get("kind"),
    icon: formData.get("icon"),
  })
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = id
    ? await supabase
        .from("categories")
        .update({ name: parsed.data.name, icon: parsed.data.icon })
        .eq("id", idSchema.parse(id))
    : await supabase.from("categories").insert(parsed.data)

  if (error) {
    if (error.code === "23505") {
      return {
        status: "error",
        fieldErrors: {
          name: "Ya tienes una categoría con ese nombre (revisa también las archivadas).",
        },
      }
    }
    console.error("[qori] saveCategory:", error.code, error.message)
    return {
      status: "error",
      message:
        "No pudimos guardar la categoría. Inténtalo de nuevo en un momento.",
    }
  }

  revalidate()
  return {
    status: "success",
    message: id
      ? "Categoría actualizada."
      : `Categoría “${parsed.data.name}” creada.`,
    at: Date.now(),
  }
}

export async function setCategoryArchived(
  id: string,
  archived: boolean
): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const supabase = await createClient()
  const { error } = await supabase
    .from("categories")
    .update({ archived })
    .eq("id", idSchema.parse(id))

  if (error) {
    console.error("[qori] setCategoryArchived:", error.message)
    return {
      status: "error",
      message: "No pudimos actualizar la categoría. Inténtalo de nuevo.",
    }
  }
  revalidate()
  return {
    status: "success",
    message: archived ? "Categoría archivada." : "Categoría restaurada.",
    at: Date.now(),
  }
}

export async function saveBudget(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await getSessionUser()
  if (!user) return SESSION_EXPIRED

  const parsed = budgetSchema.safeParse({
    category_id: formData.get("category_id"),
    month: formData.get("month"),
    amount: formData.get("amount"),
  })
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const { category_id, month, amount } = parsed.data
  const supabase = await createClient()
  const { error } = await supabase
    .from("budgets")
    .upsert(
      { user_id: user.id, category_id, month: `${month}-01`, amount },
      { onConflict: "user_id,category_id,month" }
    )

  if (error) {
    console.error("[qori] saveBudget:", error.code, error.message)
    if (error.code === "23503") {
      return {
        status: "error",
        message:
          "Esa categoría ya no está disponible o no es de gasto. Recarga la página.",
      }
    }
    return {
      status: "error",
      message:
        "No pudimos guardar el presupuesto. Inténtalo de nuevo en un momento.",
    }
  }

  revalidate()
  return {
    status: "success",
    message:
      amount > 0
        ? `Límite de ${formatPEN(amount)} desde ${monthLabel(month)}.`
        : `Quitaste el límite desde ${monthLabel(month)}.`,
    at: Date.now(),
  }
}

export async function deleteCategory(id: string): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const supabase = await createClient()
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", idSchema.parse(id))

  if (error) {
    if (error.code === "23503") {
      return {
        status: "error",
        message:
          "Esta categoría tiene movimientos o recurrentes, así que no se puede eliminar. Archívala para ocultarla sin perder tu historial.",
      }
    }
    console.error("[qori] deleteCategory:", error.message)
    return {
      status: "error",
      message: "No pudimos eliminar la categoría. Inténtalo de nuevo.",
    }
  }
  revalidate()
  return { status: "success", message: "Categoría eliminada.", at: Date.now() }
}
