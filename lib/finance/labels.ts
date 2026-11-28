import type {
  AccountType,
  CategoryKind,
  TransactionKind,
} from "@/lib/supabase/database.types"

export const ACCOUNT_TYPES: {
  value: AccountType
  label: string
  hint: string
}[] = [
  { value: "cash", label: "Efectivo", hint: "Billetes y monedas" },
  { value: "bank", label: "Banco", hint: "Cuenta de ahorros o corriente" },
  {
    value: "credit_card",
    label: "Tarjeta de crédito",
    hint: "El saldo negativo es lo que debes",
  },
  { value: "wallet", label: "Billetera digital", hint: "Yape, Plin u otras" },
]

export function accountTypeLabel(type: AccountType) {
  return ACCOUNT_TYPES.find((t) => t.value === type)?.label ?? type
}

export const TRANSACTION_KINDS: { value: TransactionKind; label: string }[] = [
  { value: "expense", label: "Gasto" },
  { value: "income", label: "Ingreso" },
  { value: "transfer", label: "Transferencia" },
]

export function kindLabel(kind: TransactionKind) {
  return TRANSACTION_KINDS.find((k) => k.value === kind)?.label ?? kind
}

export function isCategoryKind(kind: string): kind is CategoryKind {
  return kind === "income" || kind === "expense"
}

export const CATEGORY_KINDS: { value: CategoryKind; label: string }[] = [
  { value: "expense", label: "Gasto" },
  { value: "income", label: "Ingreso" },
]

export const CATEGORY_ICONS = [
  { value: "utensils", label: "Comida" },
  { value: "coffee", label: "Café" },
  { value: "shopping-cart", label: "Supermercado" },
  { value: "shopping-bag", label: "Compras" },
  { value: "shirt", label: "Ropa" },
  { value: "bus", label: "Transporte" },
  { value: "car", label: "Auto" },
  { value: "fuel", label: "Combustible" },
  { value: "plane", label: "Viajes" },
  { value: "house", label: "Vivienda" },
  { value: "plug", label: "Servicios" },
  { value: "wifi", label: "Internet" },
  { value: "smartphone", label: "Celular" },
  { value: "heart-pulse", label: "Salud" },
  { value: "pill", label: "Farmacia" },
  { value: "dumbbell", label: "Deporte" },
  { value: "graduation-cap", label: "Educación" },
  { value: "book-open", label: "Libros" },
  { value: "popcorn", label: "Ocio" },
  { value: "gamepad-2", label: "Juegos" },
  { value: "gift", label: "Regalos" },
  { value: "paw-print", label: "Mascotas" },
  { value: "baby", label: "Hijos" },
  { value: "repeat", label: "Suscripciones" },
  { value: "receipt", label: "Pagos" },
  { value: "landmark", label: "Banco" },
  { value: "briefcase", label: "Trabajo" },
  { value: "hand-coins", label: "Cobros" },
  { value: "trending-up", label: "Inversiones" },
  { value: "piggy-bank", label: "Ahorro" },
  { value: "circle-plus", label: "Otros ingresos" },
  { value: "circle-ellipsis", label: "Otros" },
] as const

export type CategoryIconName = (typeof CATEGORY_ICONS)[number]["value"]

export const CATEGORY_ICON_NAMES = CATEGORY_ICONS.map(
  (i) => i.value
) as unknown as readonly [CategoryIconName, ...CategoryIconName[]]

export const CATEGORY_TABS = ["gastos", "ingresos", "archivadas"] as const
export type CategoryTab = (typeof CATEGORY_TABS)[number]

export function parseCategoryTab(
  value: string | undefined | null
): CategoryTab {
  return (CATEGORY_TABS as readonly string[]).includes(value ?? "")
    ? (value as CategoryTab)
    : "gastos"
}
