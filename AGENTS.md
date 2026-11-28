<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Proyecto propuesto

Qori es una aplicación web personal para llevar el control de tus finanzas. Te permite registrar ingresos y gastos en tus distintas cuentas (efectivo, banco, tarjetas, Yape), clasificarlos por categorías y definir un presupuesto mensual para cada una. Con esos datos, el panel principal te muestra cuánto has gastado y cuánto te queda por categoría, tu flujo de caja del mes (ingresos frente a gastos) y cuánto estás ahorrando. También maneja gastos recurrentes como el alquiler o las suscripciones, que se registran solos cada mes, y te avisa cuando una categoría se acerca o supera su límite. Todo está protegido con inicio de sesión, y tus datos son privados y se pueden exportar cuando quieras. Así, de un vistazo, sabes a dónde se va tu plata y cómo mejorar tu ahorro.

Contexto de producto: `PRODUCT.md`. Referencia visual: `Ejemplo/Diseño.png` (inspiración, no copia).

## Decisiones confirmadas

- Uso personal / círculo pequeño. **Sin registro público**: las cuentas se crean en Supabase (Authentication → Users → Add user / Invite).
- Auth: email + contraseña. Flujos: iniciar sesión, recuperar contraseña por correo, cambiar contraseña dentro de la app (Ajustes).
- Moneda única: soles (PEN, `S/`), formato `es-PE`. Usar `lib/format.ts`.
- Interfaz en español. Acento de marca: oro.

## Stack

| Área | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Backend | Supabase (Postgres + Auth + RLS) vía `@supabase/supabase-js` y `@supabase/ssr` |
| UI | shadcn/ui (estilo `base-vega`, sobre **Base UI**, no Radix), Tailwind CSS 4, `lucide-react`, `next-themes`, `tw-animate-css` |
| Clases | `cn` (paquete `cn`, reemplaza clsx + tailwind-merge) desde `@/lib/utils` |
| Formularios | Server Actions + `useActionState` + `zod` 4. `react-hook-form` disponible para formularios complejos (agregar `@hookform/resolvers` cuando se use) |
| Tablas | `@tanstack/react-table` v9 (los ejemplos de shadcn usan v8: verificar API) |
| Gráficos | `recharts` 3 |
| Fechas | `date-fns` 4 (locale `es`), zona `America/Lima` |

Sugeridas para más adelante: `sonner` (toasts), `nuqs` (filtros en la URL), Supabase CLI (migraciones + `supabase gen types`), `pg_cron` (gastos recurrentes), Vitest/Playwright.

## Convenciones

- **Proxy, no middleware**: `proxy.ts` (raíz) llama a `lib/supabase/proxy.ts`, que refresca la sesión y redirige. Rutas públicas en `lib/auth/redirect.ts`. Al crear una sección nueva, agrégala a `RETURNABLE_PATHS` para que el login pueda devolver a ella.
- **APIs async**: `cookies()`, `headers()`, `params` y `searchParams` siempre con `await`.
- Clientes de Supabase: `lib/supabase/server.ts` (server, uno por request) y `lib/supabase/client.ts` (browser). Usuario actual: `getSessionUser()` de `lib/auth/session.ts` (usa `getClaims()`, nunca `getSession()` en el servidor).
- Formularios en diálogos: `useFormAction` (`components/finance/use-form-action.ts`) envía sin que React vacíe los campos al fallar la validación; `useOnSuccess` reacciona una vez por éxito.
- Desplegables: nunca `<select>` nativo. Usar `SelectField` (shadcn Select, listas cortas) o `ComboboxField` (shadcn Combobox con búsqueda, listas largas como categorías) de `components/finance/fields.tsx`; envían su valor en el formulario por `name`.
- Panel: `app/(app)/page.tsx` solo consulta datos; la vista es `components/dashboard/dashboard-view.tsx`. Movimientos → `toTransactionItems`/`transactionOptions` (`lib/finance/items.ts`); navegación de meses → `MonthNav`.
- Gráficos: colores de series `--chart-income` / `--chart-expense` (validados para claro y oscuro con el validador de dataviz); todo gráfico lleva leyenda, tooltip y vista de tabla.
- Consultas de datos en `lib/data/finance.ts` (server-only); esquemas zod y `parseAmount` en `lib/finance/schemas.ts`; meses en `lib/finance/month.ts`.
- Verificar sesión también en layouts/acciones protegidas (defensa en profundidad), no solo en el proxy.
- Mensajes de error con salida (qué pasó y qué hacer). Errores de Supabase → `authErrorMessage()`.
- Toda tabla en Supabase con **RLS** y política `user_id = auth.uid()`.
- Secretos solo en `.env.local` (ignorado). `.env.example` es plantilla y se commitea: nunca claves reales ahí.

## Rutas

```
app/
  (auth)/            layout de dos columnas: formulario | vista previa del panel en campo de oro
    login/           iniciar sesión
    recuperar/       pedir enlace de recuperación
    nueva-contrasena/  crear contraseña tras el enlace (requiere sesión del enlace)
    actions.ts       signIn, requestPasswordReset, setNewPassword, signOut
  auth/confirm/      route handler de enlaces de correo (token_hash u code PKCE)
  (app)/             shell protegido (sidebar + contenido)
    page.tsx         panel (?mes=YYYY-MM): saldo, ingresos/gastos/ahorro del mes, flujo de caja 6 meses, gastos por categoría y avisos de presupuesto, últimos movimientos, cuentas
    movimientos/     lista por mes con filtros en la URL (?mes=YYYY-MM&tipo=gasto|ingreso|transferencia&cuenta&categoria&q)
    cuentas/         cuentas con saldo, crear/editar/archivar/eliminar
    ajustes/         cambiar contraseña
```

## Modelo de datos (Supabase)

Migración: `supabase/migrations/20261125120000_esquema_inicial.sql`. Tipos: `lib/supabase/database.types.ts` (regenerar con `supabase gen types` al cambiar el esquema).

| Tabla / objeto | Qué guarda |
|---|---|
| `profiles` | nombre del usuario (1:1 con `auth.users`) |
| `accounts` | cuentas: `type` = `cash` \| `bank` \| `credit_card` \| `wallet` (Yape), `initial_balance` |
| `categories` | `kind` = `income` \| `expense`, `color`, `icon` (nombre lucide); se archivan, no se borran |
| `transactions` | `kind` = `income` \| `expense` \| `transfer`; `amount` siempre > 0; transfer usa `transfer_account_id` y sin categoría |
| `budgets` | límite por categoría de gasto desde `month` (día 1) en adelante; `amount = 0` lo quita |
| `recurring_transactions` | se registran solos el `day_of_month` (se ajusta a meses cortos) |
| vista `account_balances` | saldo actual por cuenta |
| vista `monthly_cashflow` | ingresos, gastos y ahorro por mes |
| rpc `budget_status(p_month)` | gastado / restante / `status` (`ok`, `cerca` ≥ 85 %, `superado`, `sin_presupuesto`) |
| rpc `process_my_recurring()` | registra los recurrentes vencidos del usuario actual |

- FKs compuestas `(id, user_id[, kind])` impiden usar cuentas/categorías de otro usuario o de tipo distinto.
- Al crear un usuario, un trigger crea su perfil, 13 categorías por defecto y la cuenta "Efectivo".
- Montos `numeric(12,2)`: llegan como `number` en JS; formatear siempre con `lib/format.ts`.
- Cron diario opcional: `supabase/opcional/cron-recurrentes.sql` (pg_cron).

## Diseño

- Tokens en `app/globals.css`: lienzo gris cálido, paneles blancos (`rounded-[28px]`, `shadow-panel`), oro (`gold`, `gold-deep`, `gold-ink`, `gold-soft`) y estados financieros (`income`, `expense`, `warning`).
- Botón primario = oro con tinta marrón. Numerales con `tabular-nums`.
- Brief de la pantalla de acceso: `.impeccable/surfaces/`. Sistema de diseño: `DESIGN.md`.

## Configuración de Supabase (Auth)

- URL Configuration → Site URL: `http://localhost:3000` (y el dominio de producción). Redirect URLs: `http://localhost:3000/auth/confirm`.
- Desactivar "Allow new users to sign up" (Authentication → Sign In / Providers) para que nadie se registre por su cuenta.
