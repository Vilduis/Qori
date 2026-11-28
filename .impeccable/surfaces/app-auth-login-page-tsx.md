---
version: 1
slug: "app-auth-login-page-tsx"
primary_target: "app/(auth)/login/page.tsx"
related_targets: ["app/(auth)/layout.tsx"]
---

# Acceso (login, recuperar, nueva contraseña)

Scope: app/(auth)/* — pantalla de acceso de Qori. Mode: Operate. Build path: code-led (sin generación de imágenes).

Audience/job: el dueño de la cuenta (uso personal, Perú) entra con correo y contraseña. No hay registro público: las cuentas se crean en Supabase. Recuperar contraseña por correo; cambiar contraseña dentro de la app (Ajustes).

Constraints: español, PEN (S/), Supabase Auth email+password, referencia visual pinned `Ejemplo/Diseño.png` (lienzo gris claro, paneles blancos muy redondeados, UI limpia), acento oro/ámbar elegido por el usuario.

## Direction contract

THESIS: La puerta de Qori muestra lo que hay detrás: la columna visual es el panel mismo, en miniatura, sobre un campo de oro. Rechaza la plantilla "formulario centrado + foto de stock" y la ilustración genérica.

OWN-WORLD: Lienzo gris cálido muy claro, paneles blancos con radio grande (24px) y sombra suave con desplazamiento; un único campo comprometido de oro (oklch ~0.82 0.14 80) que ocupa la columna derecha; tinta marrón profunda sobre oro; numerales tabulares; Inter como cara de trabajo; iconos lucide de trazo 1.75.

STORY: El usuario reconoce Qori, entiende que es su espacio privado, entra en segundos; si olvidó la contraseña, la recupera sin salir del mismo marco.

FIRST VIEWPORT: Desktop: grid 2 columnas sobre lienzo. Izquierda (≈46%): marca Qori arriba, formulario centrado max 24rem (título "Inicia sesión", correo, contraseña con mostrar/ocultar, enlace "¿Olvidaste tu contraseña?", botón primario "Entrar" ancho completo), pie con nota de acceso por invitación. Derecha: panel de oro redondeado a altura completa con una composición del panel (saldo disponible del mes grande, tarjetas de cuentas incl. Yape, barras de presupuesto por categoría, mini flujo ingresos/gastos), datos de ejemplo. Móvil: solo el formulario con una banda de oro con la marca arriba.

FORM: Forma pinned por el usuario, posición 1/1. Seed key: none — concept-seed omitido porque el usuario fijó la forma con sus palabras: "debe tener un grid para iniciar sesión … y la otra columna imagen o algo", y eligió "Vista previa del panel" (composición hecha en código con datos de ejemplo). Sin titular de venta sobre el oro: la columna es solo el panel en miniatura.

SIGNATURE: Las barras de presupuesto de la vista previa se llenan una vez al cargar (ease-out exponencial), y la cifra "Te quedan" se asienta; respeta prefers-reduced-motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
