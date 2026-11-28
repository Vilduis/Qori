import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import {
  GUEST_ONLY_PATHS,
  PUBLIC_PATHS,
  matchesPath,
  safeNext,
} from "@/lib/auth/redirect"

import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env"

function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  search?: Record<string, string>
) {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = ""
  for (const [key, value] of Object.entries(search ?? {})) {
    url.searchParams.set(key, value)
  }
  const redirect = NextResponse.redirect(url)
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") redirect.headers.set(key, value)
  })
  return redirect
}

/**
 * Refresca la sesión de Supabase en cada request y protege las rutas privadas.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const isPublic = matchesPath(pathname, PUBLIC_PATHS)

  let response = NextResponse.next({ request })

  if (!isSupabaseConfigured) {
    return isPublic ? response : redirectWithCookies(request, response, "/login")
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value)
        )
      },
    },
  })

  // No poner código entre createServerClient y getClaims().
  const { data } = await supabase.auth.getClaims()
  const isSignedIn = Boolean(data?.claims)

  if (!isSignedIn && !isPublic) {
    const next = safeNext(`${pathname}${search}`)
    return redirectWithCookies(
      request,
      response,
      "/login",
      next === "/" ? undefined : { next }
    )
  }

  if (isSignedIn && matchesPath(pathname, GUEST_ONLY_PATHS)) {
    return redirectWithCookies(request, response, "/")
  }

  return response
}
