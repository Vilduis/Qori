"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  CalendarClock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"

import { deleteTransaction } from "@/app/(app)/movimientos/actions"
import { ConfirmDialog, useRunAction } from "@/components/app/confirm-dialog"
import {
  createColumns,
  DataTable,
  DataTableRow,
  RowActionsCell,
  RowMain,
  type DataTableColumn,
} from "@/components/app/data-table"
import { RowActions, type RowAction } from "@/components/app/row-actions"
import { Button } from "@/components/ui/button"
import { dayLabel, shortDate, todayLima } from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
import type { TransactionKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

import { CategoryIcon } from "./category-icon"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { controlClass, itemClass, popupClass, type Option } from "./fields"
import {
  TransactionDialog,
  type EditableTransaction,
  type TransactionOptions,
} from "./transaction-dialog"

export function NewTransactionButton({
  options,
  defaultAccountId,
  label = "Nuevo movimiento",
  variant = "default",
}: {
  options: TransactionOptions
  defaultAccountId?: string
  label?: string
  variant?: "default" | "outline"
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        size="lg"
        variant={variant}
        onClick={() => setOpen(true)}
        className={cn(
          "h-10 rounded-xl px-4 font-semibold",
          variant === "default" && "hover:bg-gold-deep"
        )}
      >
        <Plus className="size-4" strokeWidth={2} />
        {label}
      </Button>
      <TransactionDialog
        open={open}
        onOpenChange={setOpen}
        options={options}
        defaultAccountId={defaultAccountId}
      />
    </>
  )
}

const kindFilters = [
  { value: "", label: "Todos" },
  { value: "gasto", label: "Gastos" },
  { value: "ingreso", label: "Ingresos" },
  { value: "transferencia", label: "Transferencias" },
] as const

export function TransactionFilters({
  accounts,
  categories,
}: {
  accounts: { id: string; name: string }[]
  categories: { id: string; name: string; kind: string }[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [, startTransition] = React.useTransition()
  const [q, setQ] = React.useState(params.get("q") ?? "")

  const setParam = React.useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString())
      if (value) next.set(key, value)
      else next.delete(key)
      const qs = next.toString()
      startTransition(() =>
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
      )
    },
    [params, pathname, router]
  )

  React.useEffect(() => {
    if ((params.get("q") ?? "") === q) return
    const t = setTimeout(() => setParam("q", q.trim()), 350)
    return () => clearTimeout(t)
  }, [q, params, setParam])

  const kind = params.get("tipo") ?? ""
  const expenseCats = categories.filter((c) => c.kind === "expense")
  const incomeCats = categories.filter((c) => c.kind === "income")

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div
        role="group"
        aria-label="Tipo de movimiento"
        className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1"
      >
        {kindFilters.map((k) => (
          <button
            key={k.value}
            type="button"
            aria-pressed={kind === k.value}
            onClick={() => setParam("tipo", k.value)}
            className={cn(
              "h-8 shrink-0 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              kind === k.value
                ? "bg-card text-foreground shadow-panel"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 lg:ml-auto lg:flex">
        <FilterSelect
          label="Cuenta"
          allLabel="Todas las cuentas"
          value={params.get("cuenta") ?? ""}
          onValueChange={(v) => setParam("cuenta", v)}
          groups={[
            { items: accounts.map((a) => ({ value: a.id, label: a.name })) },
          ]}
        />
        <FilterSelect
          label="Categoría"
          allLabel="Todas las categorías"
          value={params.get("categoria") ?? ""}
          onValueChange={(v) => setParam("categoria", v)}
          groups={[
            {
              label: "Gastos",
              items: expenseCats.map((c) => ({ value: c.id, label: c.name })),
            },
            {
              label: "Ingresos",
              items: incomeCats.map((c) => ({ value: c.id, label: c.name })),
            },
          ]}
        />

        <div className="relative col-span-2 lg:w-56">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <label className="sr-only" htmlFor="filtro-buscar">
            Buscar en notas
          </label>
          <input
            id="filtro-buscar"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar en notas"
            className={cn(controlClass, "h-10 pl-9 text-sm")}
          />
        </div>
      </div>
    </div>
  )
}

const ALL = "__todas__"

function FilterSelect({
  label,
  allLabel,
  value,
  onValueChange,
  groups,
}: {
  label: string
  allLabel: string
  value: string
  onValueChange: (value: string) => void
  groups: { label?: string; items: Option[] }[]
}) {
  const all = groups.flatMap((g) => g.items)
  const items = [{ value: ALL, label: allLabel }, ...all]
  return (
    <Select
      items={items}
      value={value && all.some((o) => o.value === value) ? value : ALL}
      onValueChange={(v) => onValueChange(!v || v === ALL ? "" : (v as string))}
    >
      <SelectTrigger
        aria-label={label}
        className={cn(
          controlClass,
          "w-full justify-between px-3 text-sm data-[size=default]:h-10 lg:w-48"
        )}
      >
        <SelectValue className="truncate" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className={popupClass}>
        <SelectItem value={ALL} className={itemClass}>
          {allLabel}
        </SelectItem>
        {groups.map((g, i) =>
          g.items.length ? (
            <SelectGroup key={g.label ?? i} className="p-0">
              {g.label ? <SelectSeparator /> : null}
              {g.label ? (
                <SelectLabel className="px-2.5 pt-2">{g.label}</SelectLabel>
              ) : null}
              {g.items.map((o) => (
                <SelectItem key={o.value} value={o.value} className={itemClass}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ) : null
        )}
      </SelectContent>
    </Select>
  )
}

export function ScheduledBadge({ kind }: { kind: TransactionKind }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-gold-ink dark:text-gold">
      <CalendarClock className="size-3" strokeWidth={2} aria-hidden="true" />
      {kind === "income"
        ? "Por cobrar"
        : kind === "expense"
          ? "Por pagar"
          : "Programada"}
    </span>
  )
}

export type TransactionItem = EditableTransaction & {
  categoryName: string | null
  categoryIcon: string | null
  accountName: string
  toAccountName: string | null
}

export function TransactionList({
  items,
  options,
}: {
  items: TransactionItem[]
  options: TransactionOptions
}) {
  const days = React.useMemo(() => {
    const map = new Map<string, TransactionItem[]>()
    for (const t of items) {
      const list = map.get(t.occurred_on) ?? []
      list.push(t)
      map.set(t.occurred_on, list)
    }
    return [...map.entries()]
  }, [items])

  return (
    <div className="grid grid-cols-1 gap-6">
      {days.map(([day, list]) => {
        const net = list.reduce(
          (s, t) =>
            t.kind === "income"
              ? s + t.amount
              : t.kind === "expense"
                ? s - t.amount
                : s,
          0
        )
        return (
          <section key={day} aria-label={dayLabel(day)}>
            <div className="flex items-baseline justify-between gap-3 border-b pb-2">
              <h3 className="text-[0.8125rem] font-medium text-muted-foreground first-letter:uppercase">
                {dayLabel(day)}
              </h3>
              {net !== 0 ? (
                <span className="text-[0.8125rem] text-muted-foreground tabular-nums">
                  {net > 0 ? "+" : "−"}
                  {formatPEN(Math.abs(net))}
                </span>
              ) : null}
            </div>
            <ul className="divide-y">
              {list.map((t) => (
                <TransactionRow key={t.id} item={t} options={options} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function transactionTitle(item: TransactionItem) {
  return (
    item.note ||
    (item.kind === "transfer" ? "Transferencia" : item.categoryName) ||
    "Movimiento"
  )
}

function useTransactionActions(
  item: TransactionItem,
  options: TransactionOptions
) {
  const [editing, setEditing] = React.useState(false)
  const [confirm, setConfirm] = React.useState(false)
  const [pending, run] = useRunAction()
  const title = transactionTitle(item)

  const editOptions = React.useMemo(() => {
    const ids = new Set(options.accounts.map((a) => a.id))
    const extra = [
      { id: item.account_id, name: item.accountName },
      ...(item.transfer_account_id && item.toAccountName
        ? [{ id: item.transfer_account_id, name: item.toAccountName }]
        : []),
    ]
      .filter((a) => !ids.has(a.id))
      .map((a) => ({ ...a, type: "bank" as const }))
    return extra.length
      ? { ...options, accounts: [...options.accounts, ...extra] }
      : options
  }, [options, item])

  const actions: RowAction[] = [
    { label: "Editar", icon: Pencil, onSelect: () => setEditing(true) },
    {
      label: "Eliminar",
      icon: Trash2,
      tone: "danger",
      onSelect: () => setConfirm(true),
      disabled: pending,
    },
  ]

  const dialogs = (
    <>
      <TransactionDialog
        open={editing}
        onOpenChange={setEditing}
        transaction={item}
        options={editOptions}
      />
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="¿Eliminar este movimiento?"
        description={`${title} · ${formatPEN(item.amount)}. El saldo de la cuenta se recalculará. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        tone="danger"
        onConfirm={() => run(() => deleteTransaction(item.id))}
      />
    </>
  )

  return { title, actions, dialogs }
}

function Amount({ item }: { item: TransactionItem }) {
  return (
    <span
      className={cn(
        "font-semibold whitespace-nowrap tabular-nums",
        item.kind === "income" && "text-income",
        item.kind === "transfer" && "text-muted-foreground"
      )}
    >
      <span className="sr-only">
        {item.kind === "income"
          ? "Ingreso de "
          : item.kind === "expense"
            ? "Gasto de "
            : "Transferencia de "}
      </span>
      {item.kind === "income" ? "+" : item.kind === "expense" ? "−" : ""}
      {formatPEN(item.amount)}
    </span>
  )
}

function AccountsCell({ item }: { item: TransactionItem }) {
  return item.kind === "transfer" ? (
    <>
      {item.accountName}
      <ArrowRight
        className="mx-1 inline size-3 shrink-0 align-[-1px]"
        strokeWidth={1.75}
      />
      {item.toAccountName}
    </>
  ) : (
    <>{item.accountName}</>
  )
}

function TransactionRow({
  item,
  options,
}: {
  item: TransactionItem
  options: TransactionOptions
}) {
  const { title, actions, dialogs } = useTransactionActions(item, options)

  return (
    <li className="flex items-center gap-1">
      <div className="flex min-w-0 flex-1 items-center gap-3.5 py-3">
        <CategoryIcon icon={item.categoryIcon} kind={item.kind} />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-medium">{title}</span>
            {item.occurred_on > todayLima() ? (
              <ScheduledBadge kind={item.kind} />
            ) : null}
          </span>
          <span className="flex items-center gap-1 truncate text-[0.8125rem] text-muted-foreground">
            {item.kind !== "transfer" && item.note
              ? `${item.categoryName} · `
              : ""}
            <AccountsCell item={item} />
          </span>
        </span>
        <span className="shrink-0 text-right">
          <Amount item={item} />
        </span>
      </div>
      <RowActions label={title} actions={actions} />
      {dialogs}
    </li>
  )
}

function MovementCell({ item }: { item: TransactionItem }) {
  const title = transactionTitle(item)
  return (
    <RowMain>
      <CategoryIcon
        icon={item.categoryIcon}
        kind={item.kind}
        className="size-9 rounded-lg max-sm:hidden"
      />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">{title}</span>
          {item.occurred_on > todayLima() ? (
            <span className="flex max-sm:hidden">
              <ScheduledBadge kind={item.kind} />
            </span>
          ) : null}
        </span>
        {item.occurred_on > todayLima() ? (
          <span className="mt-0.5 block sm:hidden">
            <ScheduledBadge kind={item.kind} />
          </span>
        ) : null}
        <span className="block truncate text-[0.8125rem] text-muted-foreground md:hidden">
          {shortDate(item.occurred_on)} ·{" "}
          {item.kind !== "transfer" && item.categoryName
            ? `${item.categoryName} · `
            : ""}
          <AccountsCell item={item} />
        </span>
        <span className="hidden items-center gap-1 truncate text-[0.8125rem] text-muted-foreground md:flex lg:hidden">
          <AccountsCell item={item} />
        </span>
      </span>
    </RowMain>
  )
}

const col = createColumns<TransactionItem>()

const transactionColumns: DataTableColumn<TransactionItem>[] = [
  col.display({
    id: "fecha",
    header: "Fecha",
    cell: ({ row }) => shortDate(row.original.occurred_on),
    meta: {
      className:
        "hidden w-24 text-[0.875rem] text-muted-foreground tabular-nums md:table-cell",
    },
  }),
  col.display({
    id: "movimiento",
    header: "Movimiento",
    cell: ({ row }) => <MovementCell item={row.original} />,
    meta: {
      className: "py-2.5 max-sm:w-full max-sm:max-w-0",
      headerClassName: "py-0",
    },
  }),
  col.display({
    id: "categoria",
    header: "Categoría",
    cell: ({ row }) =>
      row.original.kind === "transfer"
        ? "Transferencia"
        : row.original.categoryName,
    meta: {
      className: "hidden max-w-40 truncate text-muted-foreground md:table-cell",
    },
  }),
  col.display({
    id: "cuenta",
    header: "Cuenta",
    cell: ({ row }) => (
      <span className="flex items-center gap-1 truncate">
        <AccountsCell item={row.original} />
      </span>
    ),
    meta: {
      className: "hidden max-w-48 text-muted-foreground lg:table-cell",
    },
  }),
  col.display({
    id: "importe",
    header: "Importe",
    cell: ({ row }) => <Amount item={row.original} />,
    meta: { className: "text-right" },
  }),
  col.display({
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    cell: () => <RowActionsCell />,
    meta: { className: "w-10 pr-0 text-right" },
  }),
]

function TransactionDataRow({
  item,
  options,
  children,
}: {
  item: TransactionItem
  options: TransactionOptions
  children: React.ReactNode
}) {
  const { title, actions, dialogs } = useTransactionActions(item, options)
  return (
    <DataTableRow value={{ label: title, actions }}>
      {children}
      {dialogs}
    </DataTableRow>
  )
}

export function TransactionTable({
  items,
  options,
  caption,
}: {
  items: TransactionItem[]
  options: TransactionOptions
  caption: string
}) {
  return (
    <DataTable
      columns={transactionColumns}
      data={items}
      caption={caption}
      getRowId={(t) => t.id}
      itemLabel={{ one: "movimiento", other: "movimientos" }}
      renderRow={(item, cells) => (
        <TransactionDataRow item={item} options={options}>
          {cells}
        </TransactionDataRow>
      )}
    />
  )
}
