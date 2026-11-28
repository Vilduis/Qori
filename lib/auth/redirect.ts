export const PUBLIC_PATHS = ["/login", "/recuperar", "/auth"]

export const GUEST_ONLY_PATHS = ["/login", "/recuperar"]

export function matchesPath(pathname: string, paths: string[]) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export const RETURNABLE_PATHS = [
  "/movimientos",
  "/cuentas",
  "/categorias",
  "/recurrentes",
  "/ajustes",
  "/nueva-contrasena",
]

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
