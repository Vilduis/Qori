---
name: Qori
description: Finanzas personales en soles; un panel claro sobre lienzo cálido con un único campo de oro.
colors:
  background: "oklch(0.968 0.005 85)"
  foreground: "oklch(0.22 0.018 65)"
  card: "oklch(1 0 0)"
  primary: "oklch(0.8 0.145 80)"
  primary-foreground: "oklch(0.26 0.05 62)"
  muted: "oklch(0.955 0.008 85)"
  muted-foreground: "oklch(0.5 0.018 70)"
  border: "oklch(0.915 0.008 85)"
  input: "oklch(0.885 0.01 85)"
  ring: "oklch(0.72 0.15 75)"
  destructive: "oklch(0.56 0.2 28)"
  gold: "oklch(0.83 0.14 83)"
  gold-deep: "oklch(0.72 0.15 74)"
  gold-ink: "oklch(0.27 0.06 60)"
  gold-soft: "oklch(0.95 0.045 90)"
  income: "oklch(0.55 0.12 158)"
  expense: "oklch(0.56 0.18 32)"
  warning: "oklch(0.72 0.15 58)"
  warning-text: "oklch(0.52 0.13 55)"
typography:
  figure:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontFeature: "\"tnum\", \"cv11\", \"ss01\""
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.03em"
    fontFeature: "\"cv11\", \"ss01\""
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss01\""
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss01\""
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "\"cv11\", \"ss01\""
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "\"cv11\", \"ss01\""
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
    fontFeature: "\"cv11\", \"ss01\""
rounded:
  lg: "0.875rem"
  xl: "1.225rem"
  2xl: "1.575rem"
  shell: "28px"
  full: "9999px"
spacing:
  gutter: "12px"
  field: "8px"
  form: "20px"
  panel-inner: "20px"
  panel-x: "32px"
  panel-y: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.gold-deep}"
    textColor: "{colors.primary-foreground}"
  input-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 14px"
  shell-panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.shell}"
    padding: "{spacing.panel-y}"
  data-panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.panel-inner}"
  gold-field:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.shell}"
  nav-item:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "10px 12px"
  nav-item-active:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
  icon-tile:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.xl}"
    size: "40px"
  progress-track:
    backgroundColor: "{colors.muted}"
    rounded: "{rounded.full}"
    height: "6px"
---

# Design System: Qori

## Overview

**Creative North Star: "El campo de oro"**

Qori es un panel de finanzas personales que se lee como un escritorio ordenado: un lienzo gris cálido muy claro sobre el que flotan paneles blancos muy redondeados, separados por un margen fino y constante. El oro (qori, en quechua) no es decoración repartida: es un único campo comprometido por pantalla, o una marca pequeña que señala lo que importa (la marca, el progreso del gasto, el elemento de navegación activo). Todo lo demás es neutro cálido y tinta marrón profunda.

La densidad es de herramienta, no de folleto: cifras grandes en semibold con numerales tabulares, etiquetas pequeñas en gris, y colores de estado (ingreso, gasto, alerta) reservados a su significado financiero. La pantalla de acceso no persuade; muestra el propio panel en miniatura sobre el campo de oro, con datos de ejemplo rotulados como tales.

El movimiento es escaso y con propósito: las barras de presupuesto y de flujo se llenan una sola vez al cargar con una salida exponencial, y un aviso sube a su sitio. Con `prefers-reduced-motion` todo queda en su estado final.

**Key Characteristics:**
- Lienzo cálido (hue 85) con paneles blancos de 28px de radio y 12px de separación.
- Un solo campo de oro por pantalla; tinta marrón sobre oro, nunca blanco.
- Inter como única voz; contraste por peso (400/500/600) y tracking negativo en tamaños grandes.
- Numerales tabulares en todo monto; soles con formato `es-PE`.
- Sombras teñidas de ámbar, en dos alturas: panel y flotante.
- Iconos lucide a trazo 1.75.
- Tema oscuro completo por clase `.dark` con los mismos roles.

## Colors

Neutros cálidos de baja croma (hue 65–90) con un oro ámbar como única voz de marca y tres colores de estado financiero.

### Primary
- **Oro Qori** (`gold`): el campo comprometido. Llena la columna visual del acceso en escritorio y la banda de marca en móvil; es el fondo del isotipo.
- **Oro de acción** (`primary`): fondo del botón primario ("Entrar", "Reintentar", "Ir al panel"). Su texto es `primary-foreground`, un marrón profundo.
- **Oro hondo** (`gold-deep`): el oro que trabaja sobre blanco. Relleno de las barras de progreso, hover del botón primario, icono del elemento de navegación activo y color del cursor de texto (`caret-color`).
- **Tinta de oro** (`gold-ink`): texto e iconografía sobre cualquier superficie dorada.
- **Oro suave** (`gold-soft`): fondo de los recuadros de icono y del avatar; pista de la barra de progreso principal.

### Secondary
- **Verde ingreso** (`income`): ingresos, montos positivos y confirmaciones (alerta de éxito, icono de check).
- **Terracota gasto** (`expense`): gastos en el gráfico de flujo, saldos negativos y presupuestos excedidos.
- **Ámbar alerta** (`warning` / `warning-text`): presupuestos al 85% o más. `warning` para rellenos; `warning-text` para texto, por contraste.

### Neutral
- **Lienzo cálido** (`background`): el fondo de toda la app y de la ventana de la vista previa.
- **Papel** (`card`): todos los paneles, campos de formulario y el aviso flotante.
- **Tinta** (`foreground`): texto principal, marrón casi negro.
- **Gris cálido** (`muted-foreground`): etiquetas, títulos de panel, notas, metadatos de tabla.
- **Bruma** (`muted`): hover y estado activo de navegación; pistas de las barras de presupuesto.
- **Hilo** (`border`) e **Hilo de campo** (`input`): divisores de fila y borde de campos.
- **Anillo** (`ring`): foco visible, siempre al 50% y 3px.
- **Error** (`destructive`): mensajes de campo y alertas de error (fondo al 8%).

### Named Rules
**La Regla del Campo Único.** El oro aparece como un solo campo grande por pantalla (la columna de acceso, la banda móvil) o como marcas pequeñas. Nunca dos superficies doradas grandes en la misma vista.

**La Regla de la Tinta sobre Oro.** Sobre `gold` o `primary` el texto es `gold-ink` o `primary-foreground`. Nunca blanco.

**La Regla del Color con Significado.** `income`, `expense` y `warning` solo comunican estado financiero. No se usan como acento decorativo ni para diferenciar categorías.

## Typography

**Display Font:** Inter (con ui-sans-serif, system-ui)
**Body Font:** Inter
**Label/Mono Font:** Inter; Geist Mono está cargada como `--font-mono` pero ninguna superficie la usa.

**Character:** Una sola familia de trabajo, con las alternativas `cv11` y `ss01` activadas en el `body`. La jerarquía sale del peso y del tamaño, no de una segunda cara.

### Hierarchy
- **Figure** (600, 2.5rem, 1, -0.035em, tabular): la cifra protagonista ("Te quedan en noviembre").
- **Headline** (600, 1.75rem, sube a 2rem en `sm` en el panel; 1.25, -0.03em): el título de la pantalla ("Inicia sesión", el saludo). Las pantallas de error usan 1.5rem con -0.02em.
- **Title** (600, 1.125rem): el encabezado de la tarjeta de página ("Panel", "Ajustes"); 1rem para subsecciones.
- **Body** (400, 0.9375rem): texto de lectura, campos y botón primario (este en 600). Párrafos descriptivos limitados a 60ch.
- **Body-sm** (400/500, 0.875rem): navegación, alertas, descripciones de pasos.
- **Label** (500, 0.8125rem): títulos de panel en gris, notas de campo, enlaces secundarios, filas de tabla y pie del acceso.
- **Caption** (400, 0.75rem; 0.6875rem y 0.625rem en leyendas y ejes de gráfico): metadatos.

### Named Rules
**La Regla de los Números Mandan.** Todo monto lleva `tabular-nums` y se formatea con `formatPEN` (`S/` y `es-PE`). Los negativos usan el signo menos real (U+2212).

**La Regla del Tracking Negativo.** De 1.25rem hacia arriba el semibold lleva tracking negativo (-0.02em a -0.035em); el texto pequeño queda en tracking normal.

## Layout

En escritorio (`lg`, 1024px) cada pantalla es un lienzo con 12px de margen y 12px de separación entre paneles (`p-3`, `gap-3`), y los paneles ocupan la altura del viewport (`100svh - 1.5rem`), con las columnas laterales fijas (`sticky top-3`).

- **Acceso:** grid de dos columnas `0.92fr / 1.08fr`. La columna del formulario es un panel blanco con marca arriba, formulario de máximo 24rem centrado ópticamente (`max(3rem, 50svh - 17rem)` de margen superior) y pie con la nota de acceso. La columna derecha es el campo de oro con la vista previa del panel recortada por los bordes derecho e inferior. Bajo `lg`: solo el formulario, con una banda de oro con la marca arriba y el panel blanco montado 16px sobre ella con esquinas superiores redondeadas.
- **App:** barra lateral de 17rem + contenido. Bajo `lg`, una barra superior fija con fondo `card` al 95% y desenfoque, navegación en iconos de 40px.
- **Paneles de página:** relleno de 24px que sube a 32px en `sm`; 32px vertical en secciones de contenido. Formularios con 20px entre campos y 8px entre etiqueta y campo.
- **Altura:** la vista previa oculta filas completas de movimientos según la altura del viewport (menos de 860, 780 y 700px), para no cortar una fila a la mitad.

**La Regla del Margen de 12px.** Los paneles nunca tocan el borde del viewport en escritorio ni entre sí: 12px de lienzo los separa siempre.

## Elevation & Depth

Sistema híbrido: los paneles se separan del lienzo por tono (blanco sobre gris cálido) y por una sombra suave teñida de ámbar. Hay exactamente dos alturas, ambas como token.

### Shadow Vocabulary
- **Panel** (`--shadow-panel`): todos los paneles en reposo, de la barra lateral a las tarjetas de la vista previa.
- **Flotante** (`--shadow-float`): solo lo que se posa sobre otra superficie: la ventana del panel sobre el campo de oro y el aviso que la cruza.

### Named Rules
**La Regla de la Sombra Cálida.** Las sombras se tiñen con el hue del oro (60–70) y nunca son gris neutro ni negro duro. No hay sombras con desplazamiento sólido.

**La Regla de las Dos Alturas.** Panel para lo que descansa en el lienzo; flotante para lo que está encima de otra capa. No se crean alturas intermedias.

## Shapes

Esquinas grandes y concéntricas: cuanto más externo el contenedor, mayor el radio. El panel de página y el campo de oro usan 28px; la ventana de la vista previa, 22px (solo esquina superior izquierda, porque sale recortada); los paneles de datos, `2xl`; campos, botones, alertas, elementos de navegación y recuadros de icono, `xl`; los controles dentro de un campo (mostrar contraseña), `lg`. Las píldoras y las barras de progreso son completamente redondas. Las columnas del flujo de caja solo redondean la parte superior (3px).

El isotipo es una moneda: un cuadrado de 32 unidades con radio 9, un círculo trazado y la cola de la Q, en oro y tinta (o invertido sobre la banda dorada).

**La Regla del Radio Concéntrico.** Un elemento interno nunca tiene un radio mayor que su contenedor.

## Components

### Buttons
Directos y llenos; el oro es la acción.
- **Shape:** curva amplia (`xl`), 44px de alto.
- **Primary:** fondo `primary`, texto `primary-foreground` en semibold 0.9375rem, ancho completo en formularios. Con spinner `LoaderCircle` y texto de espera mientras envía; deshabilitado al 70%.
- **Hover / Focus:** hover a `gold-deep`; foco con anillo de 3px de `ring` al 50%; al pulsar baja 1px.
- **Ghost / enlace:** texto `muted-foreground` en label 0.8125rem o body-sm, a `foreground` en hover (con subrayado a 4px en enlaces de texto).

### Chips
- **Muestra:** una sola píldora, `gold-ink` al 10% sobre oro con texto `gold-ink` al 80%, usada para rotular "Vista previa · datos de ejemplo". Solo para declarar datos sintéticos.

### Cards / Containers
- **Corner Style:** 28px para paneles de página; `2xl` para paneles de datos.
- **Background:** `card` sobre `background`.
- **Shadow Strategy:** `--shadow-panel` (ver Elevation & Depth).
- **Border:** ninguno; la separación es tono y sombra. Los divisores internos son `border` de 1px (filas de tabla, separación de pasos).
- **Internal Padding:** 24–32px en paneles de página; 20px en paneles de datos.

### Inputs / Fields
- **Style:** 44px de alto, fondo `card`, borde de 1px `input`, radio `xl`, texto 0.9375rem, sin sombra. En oscuro, `input` al 20%.
- **Focus:** borde `ring` más anillo de 3px de `ring` al 50%.
- **Error / Disabled:** borde `destructive` y anillo de error; mensaje en label 0.8125rem `destructive` debajo, enlazado con `aria-describedby`. El campo de contraseña lleva un botón de mostrar/ocultar de 40px dentro del campo.

### Alerts
- **Error:** `destructive` al 8% de fondo con texto `destructive` e icono `CircleAlert`; radio `xl`, 14px x 12px de relleno.
- **Éxito:** `income` al 10% con texto `foreground` e icono `CircleCheck` en `income`.

### Navigation
- **Escritorio:** lista vertical en la barra lateral; cada elemento con icono de 18px y etiqueta body-sm 500, 10px x 12px de relleno, radio `xl`. Reposo en `muted-foreground`; hover con `muted` al 70%; activo con fondo `muted`, texto `foreground` e icono en `gold-deep`.
- **Móvil:** solo iconos en cuadros de 40px dentro de la barra superior; mismo tratamiento activo.
- **Pie de barra:** avatar redondo en `gold-soft` con inicial en `gold-ink`, y "Cerrar sesión" como botón ghost.

### Vista previa del panel (firma)
El panel de Qori en miniatura, construido con los mismos componentes (Figure, paneles de datos, barras de presupuesto, flujo de caja, cuentas, movimientos) y montado sobre el campo de oro. Las barras se llenan una vez al cargar (`fill-x` 1100ms, `fill-y` 900ms, escalonadas) con `--ease-out-expo`, y el aviso sube con `rise` a los 900ms. Todo monto es de ejemplo y está rotulado. Es decorativa para lectores de pantalla (`role="img"` con descripción).

### Barras de progreso
Pista redonda de 6px (8px en la cifra principal) en `muted` o `gold-soft`; relleno `gold-deep` en estado normal, `warning` desde el 85%, `expense` al exceder.

## Do's and Don'ts

### Do:
- **Do** separar paneles con 12px de lienzo y darles 28px de radio y `--shadow-panel`.
- **Do** poner `tabular-nums` y `formatPEN` en todo monto.
- **Do** usar `gold-deep` para el oro sobre blanco (progreso, icono activo) y `gold` solo como campo o en el isotipo.
- **Do** dibujar iconos lucide a trazo 1.75 (2 en spinners y botones con icono de 16px), a 16–20px.
- **Do** mantener el foco visible con el anillo de 3px de `ring` al 50% en todo control interactivo.
- **Do** rotular como ejemplo cualquier cifra que no sea del usuario.
- **Do** definir cada color nuevo en `:root` y en `.dark`.

### Don't:
- **Don't** poner texto blanco sobre oro.
- **Don't** usar más de un campo dorado grande por pantalla.
- **Don't** usar `income`, `expense` o `warning` como color decorativo.
- **Don't** usar sombras grises neutras, negras o con desplazamiento sólido; solo `--shadow-panel` y `--shadow-float`.
- **Don't** añadir una segunda familia tipográfica para titulares.
- **Don't** usar la `Card` de shadcn tal cual (anillo de 1px, `shadow-xs`, radio `xl`); el contenedor de Qori es el panel descrito arriba.
- **Don't** poner etiquetas en versalitas encima de los títulos; el título de panel en gris basta.
