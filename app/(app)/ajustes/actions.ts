"use server"

import { revalidatePath } from "next/cache"

import {
  authErrorMessage,
  changePasswordSchema,
  profileSchema,
  toFieldErrors,
  type FormState,
} from "@/lib/auth/schemas"
import { getSessionUser } from "@/lib/auth/session"
import type { ActionState } from "@/lib/finance/schemas"
import { createClient } from "@/lib/supabase/server"

export async function changePassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = changePasswordSchema.safeParse({
    current: formData.get("current"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  })

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const email = userData.user?.email

  if (!email) {
    return {
      status: "error",
      message:
        "Tu sesión expiró. Vuelve a iniciar sesión e inténtalo otra vez.",
    }
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.current,
  })

  if (verifyError) {
    return verifyError.code === "invalid_credentials"
      ? {
          status: "error",
          fieldErrors: { current: "La contraseña actual no es correcta." },
        }
      : {
          status: "error",
          message: authErrorMessage(
            verifyError.code,
            "No pudimos verificar tu contraseña actual. Inténtalo de nuevo."
          ),
        }
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  })

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(
        error.code,
        "No pudimos cambiar la contraseña. Inténtalo de nuevo en un momento."
      ),
    }
  }

  return {
    status: "success",
    message: "Tu contraseña se cambió correctamente.",
  }
}

const SESSION_EXPIRED: ActionState = {
  status: "error",
  message: "Tu sesión terminó. Vuelve a iniciar sesión e inténtalo otra vez.",
}

export async function updateProfile(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await getSessionUser()
  if (!user) return SESSION_EXPIRED

  const parsed = profileSchema.safeParse({
    full_name: formData.get("full_name"),
  })
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }
  const { full_name } = parsed.data

  const supabase = await createClient()
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name })
    .eq("id", user.id)
  const { error: authError } = await supabase.auth.updateUser({
    data: { full_name },
  })

  if (profileError || authError) {
    console.error(
      "[qori] updateProfile:",
      profileError?.message ?? authError?.message
    )
    return {
      status: "error",
      message: authErrorMessage(
        authError?.code,
        "No pudimos guardar tu nombre. Inténtalo de nuevo en un momento."
      ),
    }
  }

  await supabase.auth.refreshSession()
  revalidatePath("/", "layout")
  return { status: "success", message: "Guardamos tu nombre.", at: Date.now() }
}

export async function signOutOtherDevices(): Promise<ActionState> {
  if (!(await getSessionUser())) return SESSION_EXPIRED

  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: "others" })
  if (error) {
    console.error("[qori] signOutOtherDevices:", error.message)
    return {
      status: "error",
      message: authErrorMessage(
        error.code,
        "No pudimos cerrar las otras sesiones. Inténtalo de nuevo en un momento."
      ),
    }
  }
  return {
    status: "success",
    message: "Listo: cerramos tu sesión en los demás dispositivos.",
    at: Date.now(),
  }
}
