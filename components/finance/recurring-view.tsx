"use client"

import * as React from "react"
import { Pause, Pencil, Play, Plus, Trash2 } from "lucide-react"

import {
  deleteRecurring,
  setRecurringActive,
} from "@/app/(app)/recurrentes/actions"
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
import { shortDate } from "@/lib/finance/month"
import { isEnded, paidPayments, totalPayments } from "@/lib/finance/recurring"
import { formatPEN } from "@/lib/format"
import { cn } from "@/lib/utils"

import { CategoryIcon } from "./category-icon"
import { RecurringDialog, type EditableRecurring } from "./recurring-dialog"
import type { TransactionOptions } from "./transaction-dialog"

export type RecurringItem = EditableRecurring & {
  active: boolean
  next_run_on: string | null
  last_run_on: string | null
  categoryName: string
  categoryIcon: string | null
  categoryArchived: boolean
  accountName: string
}

export function NewRecurringButton({
  options,
}: {
  options: TransactionOptions
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl px-4 font-semibold hover:bg-gold-deep"
      >
        <Plus className="size-4" strokeWidth={2} />
        Nuevo recurrente
      </Button>
      <RecurringDialog open={open} onOpenChange={setOpen} options={options} />
    </>
  )
}

function scheduleText(r: RecurringItem) {
  if (isEnded(r)) return "Terminado"
  if (!r.active) return "En pausa"
  return r.next_run_on ? `Próximo: ${shortDate(r.next_run_on)}` : "Sin fecha"
}

function installmentText(r: RecurringItem) {
  const total = totalPayments(r)
  if (total == null) return null
  const paid = paidPayments(r)
  if (isEnded(r)) return `${total} ${total === 1 ? "pago" : "pagos"}`
  return `Cuota ${Math.min(paid + 1, total)} de ${total}`
}

function ConceptCell({ item }: { item: RecurringItem }) {
  const installment = installmentText(item)
  return (
    <RowMain>
      <CategoryIcon
        icon={item.categoryIcon}
        kind={item.kind}
        className="size-9 rounded-lg max-sm:hidden"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">
          {item.note || item.categoryName}
        </span>
        <span className="block truncate text-[0.8125rem] text-muted-foreground lg:hidden">
          {item.note ? `${item.categoryName} · ` : ""}
          {item.accountName} · día {item.day_of_month}
          {installment ? (
            <span className="md:hidden"> · {installment}</span>
          ) : null}
        </span>
        {item.note ? (
          <span className="hidden truncate text-[0.8125rem] text-muted-foreground lg:block">
            {item.categoryName}
          </span>
        ) : null}
        {item.categoryArchived && item.active ? (
          <span className="block text-[0.8125rem] whitespace-normal text-warning-text">
            <span className="sm:hidden">Categoría archivada</span>
            <span className="max-sm:hidden">
              Su categoría está archivada. Edítalo para elegir otra.
            </span>
          </span>
        ) : null}
      </span>
    </RowMain>
  )
}

function StatusCell({ item }: { item: RecurringItem }) {
  const installment = installmentText(item)
  return (
    <span className="block">
      <span className="block">{scheduleText(item)}</span>
      {installment ? (
        <span className="block text-[0.8125rem] text-muted-foreground">
          {installment}
        </span>
      ) : null}
    </span>
  )
}

function AmountCell({ item }: { item: RecurringItem }) {
  const income = item.kind === "income"
  return (
    <span className="block">
      <span
        className={cn(
          "block font-semibold tabular-nums",
          income && "text-income"
        )}
      >
        <span className="sr-only">{income ? "Ingreso de " : "Gasto de "}</span>
        {income ? "+" : "−"}
        {formatPEN(item.amount)}
      </span>
      <span className="block text-[0.8125rem] text-muted-foreground md:hidden">
        {item.active && !isEnded(item) && item.next_run_on
          ? shortDate(item.next_run_on)
          : scheduleText(item)}
      </span>
    </span>
  )
}

const col = createColumns<RecurringItem>()

const recurringColumns: DataTableColumn<RecurringItem>[] = [
  col.display({
    id: "concepto",
    header: "Concepto",
    cell: ({ row }) => <ConceptCell item={row.original} />,
    meta: { className: "py-2.5 max-sm:w-full max-sm:max-w-0" },
  }),
  col.display({
    id: "cuenta",
    header: "Cuenta",
    cell: ({ row }) => row.original.accountName,
    meta: {
      className: "hidden max-w-40 truncate text-muted-foreground lg:table-cell",
    },
  }),
  col.display({
    id: "dia",
    header: "Día",
    cell: ({ row }) => row.original.day_of_month,
    meta: {
      className: "hidden w-14 text-muted-foreground tabular-nums lg:table-cell",
    },
  }),
  col.display({
    id: "estado",
    header: "Estado",
    cell: ({ row }) => <StatusCell item={row.original} />,
    meta: { className: "hidden w-40 md:table-cell" },
  }),
  col.display({
    id: "monto",
    header: "Monto",
    cell: ({ row }) => <AmountCell item={row.original} />,
    meta: { className: "text-right" },
  }),
  col.display({
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    cell: () => <RowActionsCell />,
    meta: { className: "w-10 pr-0 text-right" },
  }),
]

export function RecurringList({
  items,
  options,
}: {
  items: RecurringItem[]
  options: TransactionOptions
}) {
  return (
    <DataTable
      columns={recurringColumns}
      data={items}
      caption="Recurrentes"
      getRowId={(r) => r.id}
      itemLabel={{ one: "recurrente", other: "recurrentes" }}
      renderRow={(item, cells) => (
        <RecurringRow item={item} options={options}>
          {cells}
        </RecurringRow>
      )}
    />
  )
}

function RecurringRow({
  item,
  options,
  children,
}: {
  item: RecurringItem
  options: TransactionOptions
  children: React.ReactNode
}) {
  const [editing, setEditing] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [pending, run] = useRunAction()

  const ended = isEnded(item)
  const title = item.note || item.categoryName

  const actions: RowAction[] = [
    { label: "Editar", icon: Pencil, onSelect: () => setEditing(true) },
    {
      label: item.active ? "Pausar" : "Reanudar",
      icon: item.active ? Pause : Play,
      onSelect: () => run(() => setRecurringActive(item.id, !item.active)),
      disabled: pending,
      hidden: ended,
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
      value={{ label: title, actions }}
      className={cn((!item.active || ended) && "opacity-70")}
    >
      {children}
      <RecurringDialog
        open={editing}
        onOpenChange={setEditing}
        recurring={item}
        options={options}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`¿Eliminar “${title}”?`}
        description="Dejará de registrarse cada mes. Los movimientos que ya creó se conservan. Si solo quieres detenerlo un tiempo, mejor ponlo en pausa."
        confirmLabel="Eliminar recurrente"
        tone="danger"
        onConfirm={() => run(() => deleteRecurring(item.id))}
      />
    </DataTableRow>
  )
}
