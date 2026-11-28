import type { TransactionOptions } from "@/components/finance/transaction-dialog"
import type { TransactionItem } from "@/components/finance/transactions-view"
import type {
  AccountWithBalance,
  Category,
  Transaction,
} from "@/lib/data/finance"

/** Opciones de los formularios de movimientos (solo cuentas activas). */
export function transactionOptions(
  accounts: AccountWithBalance[],
  categories: Category[]
): TransactionOptions {
  return {
    accounts: accounts
      .filter((a) => !a.archived)
      .map((a) => ({ id: a.account_id, name: a.name, type: a.type })),
    categories: categories.map((c) => ({ id: c.id, name: c.name, kind: c.kind })),
  }
}

/** Une cada movimiento con los nombres de su cuenta y categoría. */
export function toTransactionItems(
  transactions: Transaction[],
  accounts: AccountWithBalance[],
  categories: Category[]
): TransactionItem[] {
  const accountName = new Map(accounts.map((a) => [a.account_id, a.name]))
  const category = new Map(categories.map((c) => [c.id, c]))
  return transactions.map((t) => {
    const cat = t.category_id ? category.get(t.category_id) : undefined
    return {
      id: t.id,
      kind: t.kind,
      amount: Number(t.amount),
      account_id: t.account_id,
      transfer_account_id: t.transfer_account_id,
      category_id: t.category_id,
      occurred_on: t.occurred_on,
      note: t.note,
      categoryName: cat?.name ?? null,
      categoryIcon: cat?.icon ?? null,
      accountName: accountName.get(t.account_id) ?? "Cuenta",
      toAccountName: t.transfer_account_id
        ? (accountName.get(t.transfer_account_id) ?? "Cuenta")
        : null,
    }
  })
}
