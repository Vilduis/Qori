"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { deleteTransaction } from "@/app/(app)/movimientos/actions"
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
import { dayLabel } from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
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

/* ---------------------------------------------------------------- botón -- */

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

/* -------------------------------------------------------------- filtros -- */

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

  // Búsqueda con pequeña espera mientras se escribe.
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
              "h-8 shrink-0 rounded-lg px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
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
          groups={[{ items: accounts.map((a) => ({ value: a.id, label: a.name })) }]}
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

/** Filtro con el Select de shadcn; "todas" se representa con un valor centinela. */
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
        className={cn(controlClass, "w-full justify-between px-3 text-sm data-[size=default]:h-10 lg:w-48")}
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

/* ---------------------------------------------------------------- lista -- */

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
            t.kind === "income" ? s + t.amount : t.kind === "expense" ? s - t.amount : s,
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

function TransactionRow({
  item,
  options,
}: {
  item: TransactionItem
  options: TransactionOptions
}) {
  const [editing, setEditing] = React.useState(false)
  const [confirm, setConfirm] = React.useState(false)
  const [pending, startTransition] = React.useTransition()

  const title =
    item.note ||
    (item.kind === "transfer" ? "Transferencia" : item.categoryName) ||
    "Movimiento"

  // Si la cuenta del movimiento está archivada, igual debe poder editarse.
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

  return (
    <li className="group flex items-center gap-1">
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="-mx-2 flex min-w-0 flex-1 items-center gap-3.5 rounded-xl px-2 py-3 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CategoryIcon icon={item.categoryIcon} kind={item.kind} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{title}</span>
          <span className="flex items-center gap-1 truncate text-[0.8125rem] text-muted-foreground">
            {item.kind === "transfer" ? (
              <>
                {item.accountName}
                <ArrowRight className="size-3 shrink-0" strokeWidth={1.75} />
                {item.toAccountName}
              </>
            ) : (
              <>
                {item.note ? `${item.categoryName} · ` : ""}
                {item.accountName}
              </>
            )}
          </span>
        </span>
        <span
          className={cn(
            "shrink-0 text-right font-semibold tabular-nums",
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
      </button>

      <button
        type="button"
        aria-label={`Eliminar ${title}`}
        disabled={pending}
        onClick={() => setConfirm(true)}
        className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
      >
        <Trash2 className="size-4" strokeWidth={1.75} />
      </button>

      <TransactionDialog
        open={editing}
        onOpenChange={setEditing}
        transaction={item}
        options={editOptions}
      />

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este movimiento?</AlertDialogTitle>
            <AlertDialogDescription>
              {title} · {formatPEN(item.amount)}. El saldo de la cuenta se
              recalculará. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="rounded-xl"
              onClick={() => {
                setConfirm(false)
                startTransition(async () => {
                  const res = await deleteTransaction(item.id)
                  if (res.status === "success") toast.success(res.message)
                  else toast.error(res.message)
                })
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  )
}
