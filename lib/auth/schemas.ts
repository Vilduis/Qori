import { z } from "zod"

const email = z
  .string()
  .trim()
  .min(1, "Escribe tu correo.")
  .pipe(z.email("Ese correo no parece válido."))

const newPassword = z
  .string()
  .min(8, "Usa al menos 8 caracteres.")
  .max(72, "Usa como máximo 72 caracteres.")

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Escribe tu contraseña."),
})

export const resetRequestSchema = z.object({ email })

export const newPasswordSchema = z
  .object({
    password: newPassword,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Las contraseñas no coinciden.",
  })

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Escribe tu contraseña actual."),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Las contraseñas no coinciden.",
  })
  .refine((d) => d.password !== d.current, {
    path: ["password"],
    message: "La nueva contraseña debe ser distinta de la actual.",
  })

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Escribe tu nombre.")
    .max(80, "Usa como máximo 80 caracteres."),
})

export type FieldErrors = Partial<Record<string, string>>

export type FormState = {
  status: "idle" | "error" | "success"
  message?: string
  fieldErrors?: FieldErrors
  values?: { email?: string }
}

export const initialFormState: FormState = { status: "idle" }

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form")
    if (!out[key]) out[key] = issue.message
  }
  return out
}

export function authErrorMessage(code: string | undefined, fallback: string) {
  switch (code) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos. Revisa ambos e inténtalo de nuevo."
    case "email_not_confirmed":
      return "Tu correo aún no está confirmado. Revisa tu bandeja de entrada."
    case "user_banned":
      return "Esta cuenta está desactivada. Contacta a quien administra Qori."
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo."
    case "same_password":
      return "La nueva contraseña debe ser distinta de la actual."
    case "weak_password":
      return "Esa contraseña es muy débil. Combina letras, números y símbolos."
    case "reauthentication_needed":
      return "Por seguridad, cierra sesión, vuelve a entrar e inténtalo otra vez."
    default:
      return fallback
  }
}

export const NOT_CONFIGURED_MESSAGE =
  "Qori aún no está conectado a Supabase. Completa .env.local (mira .env.example) y reinicia el servidor."
