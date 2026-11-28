"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { safeNext } from "@/lib/auth/redirect"
import {
  NOT_CONFIGURED_MESSAGE,
  authErrorMessage,
  newPasswordSchema,
  resetRequestSchema,
  signInSchema,
  toFieldErrors,
  type FormState,
} from "@/lib/auth/schemas"
import { isSupabaseConfigured } from "@/lib/supabase/env"
import { createClient } from "@/lib/supabase/server"

export async function signIn(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
  const parsed = signInSchema.safeParse({
    email,
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: toFieldErrors(parsed.error),
      values: { email },
    }
  }

  if (!isSupabaseConfigured) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, values: { email } }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(
        error.code,
        "No pudimos iniciar sesión. Inténtalo de nuevo en un momento."
      ),
      values: { email },
    }
  }

  redirect(safeNext(String(formData.get("next") ?? "")))
}

async function siteOrigin() {
  const h = await headers()
  const origin = h.get("origin")
  if (origin) return origin
  const host = h.get("x-forwarded-host") ?? h.get("host")
  const proto = h.get("x-forwarded-proto") ?? "http"
  return `${proto}://${host}`
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
  const parsed = resetRequestSchema.safeParse({ email })

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: toFieldErrors(parsed.error),
      values: { email },
    }
  }

  if (!isSupabaseConfigured) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, values: { email } }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${await siteOrigin()}/auth/confirm?next=/nueva-contrasena`,
    }
  )

  // Solo mostramos error si es de límite de envíos: no revelamos si el correo existe.
  if (
    error &&
    (error.code === "over_email_send_rate_limit" ||
      error.code === "over_request_rate_limit")
  ) {
    return {
      status: "error",
      message: authErrorMessage(error.code, ""),
      values: { email },
    }
  }

  return { status: "success", values: { email: parsed.data.email } }
}

export async function setNewPassword(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  })

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  })

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(
        error.code,
        "No pudimos guardar la contraseña. Pide un enlace nuevo e inténtalo otra vez."
      ),
    }
  }

  redirect("/?bienvenida=contrasena")
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect("/login")
}
