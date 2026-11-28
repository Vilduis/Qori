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
