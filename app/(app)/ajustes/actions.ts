"use server"

import {
  authErrorMessage,
  changePasswordSchema,
  toFieldErrors,
  type FormState,
} from "@/lib/auth/schemas"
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
      message: "Tu sesión expiró. Vuelve a iniciar sesión e inténtalo otra vez.",
    }
  }

  // Confirmamos la contraseña actual antes de cambiarla.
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

  return { status: "success", message: "Tu contraseña se cambió correctamente." }
}
