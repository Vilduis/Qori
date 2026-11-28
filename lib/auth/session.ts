import "server-only"

import { connection } from "next/server"
import { cache } from "react"

import { isSupabaseConfigured } from "@/lib/supabase/env"
import { createClient } from "@/lib/supabase/server"

export type SessionUser = {
  id: string
  email: string
  name: string
}

/**
 * Usuario de la sesión actual, verificado contra la firma del JWT.
 * Memoizado por request.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  await connection()
  if (!isSupabaseConfigured) return null
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) return null

  const email = typeof claims.email === "string" ? claims.email : ""
  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>
  const fullName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.name === "string"
        ? meta.name
        : ""
  const fallback = email.split("@")[0] ?? ""
  const name = (fullName || fallback).split(" ")[0] ?? ""

  return {
    id: claims.sub,
    email,
    name: name ? name[0]!.toUpperCase() + name.slice(1) : "",
  }
})
