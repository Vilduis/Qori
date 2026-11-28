/** Rutas accesibles sin sesión. */
export const PUBLIC_PATHS = ["/login", "/recuperar", "/auth"]

/** Rutas a las que un usuario con sesión no necesita volver. */
export const GUEST_ONLY_PATHS = ["/login", "/recuperar"]

export function matchesPath(pathname: string, paths: string[]) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/**
 * Rutas internas a las que se puede volver tras iniciar sesión.
 * Agrega aquí cada sección nueva de la app (además de "/").
 */
export const RETURNABLE_PATHS = [
  "/movimientos",
  "/cuentas",
  "/ajustes",
  "/nueva-contrasena",
]

/**
 * Solo permite volver a rutas internas conocidas: evita open redirects y
 * que un enlace mal escrito (p. ej. /regiter) termine en un 404 tras entrar.
 */
export function safeNext(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback
  }
  const pathname = value.split(/[?#]/)[0] ?? ""
  if (pathname === "/" || matchesPath(pathname, RETURNABLE_PATHS)) {
    return value
  }
  return fallback
}
