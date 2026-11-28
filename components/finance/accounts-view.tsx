"use client"

import * as React from "react"
import Link from "next/link"
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import {
  deleteAccount,
  setAccountArchived,
} from "@/app/(app)/cuentas/actions"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { accountTypeLabel } from "@/lib/finance/labels"
import { formatPEN } from "@/lib/format"
import type { AccountType } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

import { AccountDialog, type EditableAccount } from "./account-dialog"
import { AccountIcon } from "./account-icon"

export type AccountItem = EditableAccount & {
  balance: number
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

export function AccountList({
  accounts,
  archived = false,
}: {
  accounts: AccountItem[]
  archived?: boolean
}) {
  return (
    <ul className="divide-y">
      {accounts.map((a) => (
        <AccountRow key={a.account_id} account={a} archived={archived} />
      ))}
    </ul>
  )
}

const iconButton =
  "grid size-9 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"

function AccountRow({
  account,
  archived,
}: {
  account: AccountItem
  archived: boolean
}) {
  const [editing, setEditing] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [pending, startTransition] = React.useTransition()

  function run(fn: () => Promise<{ status: string; message?: string }>) {
    startTransition(async () => {
      const res = await fn()
      if (res.status === "success") toast.success(res.message)
      else toast.error(res.message)
    })
  }

  const negative = account.balance < 0

  return (
    <li
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]",
        archived && "opacity-70"
      )}
    >
      <AccountIcon type={account.type} />

      <div className="min-w-0">
        <p className="truncate font-medium">{account.name}</p>
        <p className="text-[0.8125rem] text-muted-foreground">
          {accountTypeLabel(account.type)}
        </p>
      </div>

      <p
        className={cn(
          "text-right text-[1.125rem] font-semibold tracking-[-0.01em] tabular-nums",
          negative && "text-expense"
        )}
      >
        {formatPEN(account.balance)}
      </p>

      <div className="col-span-3 -mr-1.5 flex items-center justify-end gap-0.5 sm:col-span-1">
        {!archived ? (
          <>
            <Link
              href={`/movimientos?cuenta=${account.account_id}`}
              className="mr-1 inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-[0.8125rem] font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Movimientos
              <ArrowRight className="size-3.5" strokeWidth={1.75} />
            </Link>
            <button
              type="button"
              className={iconButton}
              aria-label={`Editar ${account.name}`}
              onClick={() => setEditing(true)}
            >
              <Pencil className="size-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              className={iconButton}
              aria-label={`Archivar ${account.name}`}
              disabled={pending}
              onClick={() =>
                run(() => setAccountArchived(account.account_id, true))
              }
            >
              <Archive className="size-4" strokeWidth={1.75} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className={cn(iconButton, "w-auto gap-1.5 px-2.5 text-[0.8125rem] font-medium")}
            disabled={pending}
            onClick={() =>
              run(() => setAccountArchived(account.account_id, false))
            }
          >
            <ArchiveRestore className="size-4" strokeWidth={1.75} />
            Restaurar
          </button>
        )}
        <button
          type="button"
          className={cn(iconButton, "hover:text-destructive")}
          aria-label={`Eliminar ${account.name}`}
          disabled={pending}
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="size-4" strokeWidth={1.75} />
        </button>
      </div>

      <AccountDialog open={editing} onOpenChange={setEditing} account={account} />

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar “{account.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Solo se puede eliminar una cuenta sin movimientos. Si tiene
              historial, archívala: deja de aparecer pero tus registros se
              conservan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="rounded-xl"
              onClick={() => {
                setConfirmDelete(false)
                run(() => deleteAccount(account.account_id))
              }}
            >
              Eliminar cuenta
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  )
}
