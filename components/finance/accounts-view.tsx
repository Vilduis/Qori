"use client"

import * as React from "react"
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"

import { deleteAccount, setAccountArchived } from "@/app/(app)/cuentas/actions"
import { ConfirmDialog, useRunAction } from "@/components/app/confirm-dialog"
import {
  createColumns,
  DataTable,
  DataTableRow,
  RowActionsCell,
  RowMain,
  type DataTableColumn,
} from "@/components/app/data-table"
import type { RowAction } from "@/components/app/row-actions"
import { Button } from "@/components/ui/button"
import { accountTypeLabel } from "@/lib/finance/labels"
import { formatPEN } from "@/lib/format"
import type { AccountType } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

import { AccountDialog, type EditableAccount } from "./account-dialog"
import { AccountIcon } from "./account-icon"

export type AccountItem = EditableAccount & {
  balance: number
  scheduled: number
  archived: boolean
  type: AccountType
}

export function NewAccountButton() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl px-4 font-semibold hover:bg-gold-deep"
      >
        <Plus className="size-4" strokeWidth={2} />
        Nueva cuenta
      </Button>
      <AccountDialog open={open} onOpenChange={setOpen} />
    </>
  )
}

function Balance({ account }: { account: AccountItem }) {
  return (
    <span className="block">
      <span
        className={cn(
          "block font-semibold tabular-nums",
          account.balance < 0 && "text-expense"
        )}
      >
        {formatPEN(account.balance)}
      </span>
      {account.scheduled !== 0 ? (
        <span className="block text-[0.75rem] text-muted-foreground tabular-nums max-sm:whitespace-normal">
          {account.scheduled < 0
            ? `${formatPEN(-account.scheduled)} por pagar`
            : `${formatPEN(account.scheduled)} por cobrar`}
        </span>
      ) : null}
    </span>
  )
}

function Projected({ account }: { account: AccountItem }) {
  if (account.scheduled === 0)
    return <span className="text-muted-foreground">—</span>
  const projected = account.balance + account.scheduled
  return (
    <span className={cn("tabular-nums", projected < 0 && "text-expense")}>
      {formatPEN(projected)}
    </span>
  )
}

const col = createColumns<AccountItem>()

const accountColumns: DataTableColumn<AccountItem>[] = [
  col.display({
    id: "cuenta",
    header: "Cuenta",
    cell: ({ row }) => (
      <RowMain>
        <AccountIcon type={row.original.type} className="max-sm:hidden" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            {row.original.name}
          </span>
          <span className="block truncate text-[0.8125rem] text-muted-foreground md:hidden">
            {accountTypeLabel(row.original.type)}
          </span>
        </span>
      </RowMain>
    ),
    meta: { className: "py-2.5 max-sm:w-full max-sm:max-w-0" },
  }),
  col.display({
    id: "tipo",
    header: "Tipo",
    cell: ({ row }) => accountTypeLabel(row.original.type),
    meta: { className: "hidden w-40 text-muted-foreground md:table-cell" },
  }),
  col.display({
    id: "saldo",
    header: "Saldo",
    cell: ({ row }) => <Balance account={row.original} />,
    meta: { className: "text-right" },
  }),
  col.display({
    id: "proyectado",
    header: "Tras lo programado",
    cell: ({ row }) => <Projected account={row.original} />,
    meta: { className: "hidden w-44 text-right lg:table-cell" },
  }),
  col.display({
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    cell: () => <RowActionsCell />,
    meta: { className: "w-10 pr-0 text-right" },
  }),
]

export function AccountList({
  accounts,
  archived = false,
}: {
  accounts: AccountItem[]
  archived?: boolean
}) {
  return (
    <DataTable
      columns={accountColumns}
      data={accounts}
      caption={archived ? "Cuentas archivadas" : "Cuentas"}
      getRowId={(a) => a.account_id}
      itemLabel={{ one: "cuenta", other: "cuentas" }}
      renderRow={(account, cells) => (
        <AccountRow account={account} archived={archived}>
          {cells}
        </AccountRow>
      )}
    />
  )
}

function AccountRow({
  account,
  archived,
  children,
}: {
  account: AccountItem
  archived: boolean
  children: React.ReactNode
}) {
  const [editing, setEditing] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [pending, run] = useRunAction()

  const actions: RowAction[] = [
    {
      label: "Ver movimientos",
      icon: ArrowRight,
      href: `/movimientos?cuenta=${account.account_id}`,
      hidden: archived,
    },
    {
      label: "Editar",
      icon: Pencil,
      onSelect: () => setEditing(true),
      hidden: archived,
    },
    {
      label: "Archivar",
      icon: Archive,
      onSelect: () => run(() => setAccountArchived(account.account_id, true)),
      disabled: pending,
      hidden: archived,
    },
    {
      label: "Restaurar",
      icon: ArchiveRestore,
      onSelect: () => run(() => setAccountArchived(account.account_id, false)),
      disabled: pending,
      hidden: !archived,
    },
    {
      label: "Eliminar",
      icon: Trash2,
      tone: "danger",
      onSelect: () => setConfirmDelete(true),
      disabled: pending,
    },
  ]

  return (
    <DataTableRow
      value={{
        label: account.name,
        actions,
      }}
      className={cn(archived && "opacity-70")}
    >
      {children}
      <AccountDialog
        open={editing}
        onOpenChange={setEditing}
        account={account}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`¿Eliminar “${account.name}”?`}
        description="Solo se puede eliminar una cuenta sin movimientos. Si tiene historial, archívala: deja de aparecer pero tus registros se conservan."
        confirmLabel="Eliminar cuenta"
        tone="danger"
        onConfirm={() => run(() => deleteAccount(account.account_id))}
      />
    </DataTableRow>
  )
}
