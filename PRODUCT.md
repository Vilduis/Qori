# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Uso personal o de un círculo pequeño (el autor y quizás familia/amigos), en Perú. Cada persona entra con su propia cuenta para registrar y revisar sus finanzas del día a día: anotar un gasto apenas ocurre, revisar a fin de mes cuánto se gastó por categoría y cuánto se ahorró.

## Product Purpose

Qori ("oro" en quechua) es una aplicación web para llevar el control de las finanzas personales. Permite registrar ingresos y gastos en distintas cuentas (efectivo, banco, tarjetas, Yape), clasificarlos por categorías y definir un presupuesto mensual por categoría. El panel principal muestra cuánto se gastó y cuánto queda por categoría, el flujo de caja del mes (ingresos frente a gastos) y el ahorro. Éxito: de un vistazo saber a dónde se va la plata y cómo mejorar el ahorro.

## Positioning

Hecha a la medida de la realidad peruana: soles, Yape como cuenta de primera clase, y gastos recurrentes (alquiler, suscripciones) que se registran solos. Herramienta personal, no un producto comercial.

## Operating Context

- Acceso siempre detrás de inicio de sesión; no hay páginas públicas de marketing. La pantalla de acceso solo deja entrar, no necesita persuadir.
- Uso tanto en escritorio (revisión mensual) como en el celular (registrar un gasto al momento).

## Capabilities and Constraints

- Moneda única: soles (PEN, `S/`). Formato `es-PE`.
- Autenticación: email + contraseña con Supabase Auth (registro, inicio de sesión, recuperación de contraseña).
- Datos privados por usuario (RLS en Supabase); exportables (CSV).
- Gastos recurrentes automáticos; alertas cuando una categoría se acerca o supera su presupuesto.
- Idioma de la interfaz: español.
- Pendiente: proyecto de Supabase aún no creado (no hay claves).

## Brand Commitments

- Nombre: Qori. Referencia visual del panel: `Ejemplo/Diseño.png` (inspiración, no copia).

## Evidence on Hand

- No hay datos reales, logos ni fotografía propia todavía. No inventar testimonios, cifras ni usuarios.

## Product Principles

1. Registrar un movimiento debe tomar segundos.
2. El panel responde primero "¿cuánto me queda?" antes que cualquier otra cosa.
3. Privacidad por defecto: cada usuario solo ve lo suyo.
4. Claridad sobre decoración: los números mandan.
