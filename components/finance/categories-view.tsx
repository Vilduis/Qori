"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react"

import {
  deleteCategory,
  setCategoryArchived,
} from "@/app/(app)/categorias/actions"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CategoryTab } from "@/lib/finance/labels"
import { currentMonth } from "@/lib/finance/month"
import { formatPEN } from "@/lib/format"
import type { BudgetStatus, CategoryKind } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

import {
  BudgetDialog,
  CategoryDialog,
  type EditableCategory,
} from "./category-dialog"
import { CategoryIcon } from "./category-icon"

export type CategoryItem = EditableCategory & {
  archived: boolean
  budget?: {
    budget: number | null
    spent: number
    remaining: number | null
    ratio: number | null
    status: BudgetStatus
  }
  received?: number
}

type Budget = NonNullable<CategoryItem["budget"]>

export function NewCategoryButton() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen(true)}
        className="h-10 rounded-xl px-4 font-semibold hover:bg-gold-deep"
      >
        <Plus className="size-4" strokeWidth={2} />
        Nueva categoría
      </Button>
      <CategoryDialog open={open} onOpenChange={setOpen} />
    </>
  )
}

function AddCategoryButton({ kind }: { kind: CategoryKind }) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="rounded-lg text-muted-foreground"
      >
        <Plus className="size-3.5" strokeWidth={2} />
        {kind === "income" ? "Categoría de ingreso" : "Categoría de gasto"}
      </Button>
      <CategoryDialog open={open} onOpenChange={setOpen} defaultKind={kind} />
    </>
  )
}

function movementsHref(category: CategoryItem, month: string) {
  const p = new URLSearchParams()
  if (month !== currentMonth()) p.set("mes", month)
  p.set("tipo", category.kind === "income" ? "ingreso" : "gasto")
  p.set("categoria", category.id)
  return `/movimientos?${p}`
}

const hasLimit = (b: Budget | undefined) => b?.budget != null && b.budget > 0

export function CategoryTabs({
  tab,
  month,
  expense,
  income,
  archived,
}: {
  tab: CategoryTab
  month: string
  expense: CategoryItem[]
  income: CategoryItem[]
  archived: CategoryItem[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [value, setValue] = React.useState<CategoryTab>(tab)

  function change(next: CategoryTab) {
    setValue(next)
    const p = new URLSearchParams(params)
    if (next === "gastos") p.delete("vista")
    else p.set("vista", next)
    const qs = p.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  return (
    <Tabs
      value={value}
      onValueChange={(v) => change(v as CategoryTab)}
      className="gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList className="h-10 w-full rounded-xl sm:w-fit">
          <TabsTrigger value="gastos" className="rounded-lg px-2 sm:px-3">
            Gastos
            <Count n={expense.length} />
          </TabsTrigger>
          <TabsTrigger value="ingresos" className="rounded-lg px-2 sm:px-3">
            Ingresos
            <Count n={income.length} />
          </TabsTrigger>
          <TabsTrigger value="archivadas" className="rounded-lg px-2 sm:px-3">
            Archivadas
            <Count n={archived.length} />
          </TabsTrigger>
        </TabsList>
        {value !== "archivadas" ? (
          <AddCategoryButton
            kind={value === "ingresos" ? "income" : "expense"}
          />
        ) : null}
      </div>

      <TabsContent value="gastos">
        {expense.length ? (
          <CategoryTable variant="expense" items={expense} month={month} />
        ) : (
          <Empty>No tienes categorías de gasto activas.</Empty>
        )}
      </TabsContent>
      <TabsContent value="ingresos">
        {income.length ? (
          <CategoryTable variant="income" items={income} month={month} />
        ) : (
          <Empty>No tienes categorías de ingreso activas.</Empty>
        )}
      </TabsContent>
      <TabsContent value="archivadas">
        <p className="mb-2 text-[0.8125rem] text-muted-foreground">
          No aparecen al registrar movimientos ni en los presupuestos, pero su
          historial se conserva. Solo se pueden eliminar si nunca se usaron.
        </p>
        {archived.length ? (
          <CategoryTable variant="archived" items={archived} month={month} />
        ) : (
          <Empty>No tienes categorías archivadas.</Empty>
        )}
      </TabsContent>
    </Tabs>
  )
}

function Count({ n }: { n: number }) {
  return (
    <span className="text-[0.75rem] text-muted-foreground tabular-nums max-sm:hidden">
      {n}
    </span>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-6 text-[0.9375rem] text-muted-foreground">{children}</p>
  )
}

function StatusBadge({ budget: b }: { budget: Budget }) {
  if (!hasLimit(b))
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Sin límite
      </Badge>
    )
  if (b.status === "superado")
    return <Badge variant="destructive">Superado</Badge>
  if (b.status === "cerca")
    return <Badge className="bg-warning/15 text-warning-text">Cerca</Badge>
  return <Badge variant="secondary">Bien</Badge>
}

function Progress({ budget: b }: { budget: Budget }) {
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        b.status === "superado"
          ? "text-expense"
          : b.status === "cerca"
            ? "text-warning-text"
            : "text-foreground"
      )}
    >
      {Math.round((b.ratio ?? 0) * 100)} %
    </span>
  )
}

function Remaining({ budget: b }: { budget: Budget }) {
  if (!hasLimit(b)) return <span className="text-muted-foreground">—</span>
  const r = b.remaining ?? 0
  return (
    <span className={cn("font-semibold tabular-nums", r < 0 && "text-expense")}>
      {r < 0 ? "−" : ""}
      {formatPEN(Math.abs(r))}
    </span>
  )
}

function CategoryName({ item }: { item: CategoryItem }) {
  const b = item.budget
  return (
    <RowMain>
      <CategoryIcon
        icon={item.icon}
        kind={item.kind}
        className="size-9 rounded-lg max-sm:hidden"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{item.name}</span>
        {b ? (
          <span className="block md:hidden">
            {hasLimit(b) ? (
              <>
                <span className="block truncate text-[0.8125rem] text-muted-foreground tabular-nums">
                  <Progress budget={b} /> de {formatPEN(b.budget!)}
                </span>
              </>
            ) : (
              <span className="block truncate text-[0.8125rem] text-muted-foreground tabular-nums">
                {formatPEN(b.spent)} · sin límite
              </span>
            )}
          </span>
        ) : null}
      </span>
    </RowMain>
  )
}

const col = createColumns<CategoryItem>()

const nameColumn = col.display({
  id: "categoria",
  header: "Categoría",
  cell: ({ row }) => <CategoryName item={row.original} />,
  meta: { className: "py-2.5 max-sm:w-full max-sm:max-w-0" },
})

const actionsColumn = col.display({
  id: "acciones",
  header: () => <span className="sr-only">Acciones</span>,
  cell: () => <RowActionsCell />,
  meta: { className: "w-10 pr-0 text-right" },
})

const expenseColumns: DataTableColumn<CategoryItem>[] = [
  nameColumn,
  col.display({
    id: "avance",
    header: "Avance del mes",
    cell: ({ row }) => {
      const b = row.original.budget!
      return hasLimit(b) ? (
        <Progress budget={b} />
      ) : (
        <span className="text-muted-foreground">—</span>
      )
    },
    meta: { className: "hidden md:table-cell" },
  }),
  col.display({
    id: "gastado",
    header: "Gastado",
    cell: ({ row }) => (
      <span className="tabular-nums">
        {formatPEN(row.original.budget!.spent)}
      </span>
    ),
    meta: { className: "hidden text-right md:table-cell" },
  }),
  col.display({
    id: "limite",
    header: "Límite",
    cell: ({ row }) => {
      const b = row.original.budget!
      return hasLimit(b) ? (
        <span className="text-muted-foreground tabular-nums">
          {formatPEN(b.budget!)}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      )
    },
    meta: { className: "hidden text-right lg:table-cell" },
  }),
  col.display({
    id: "queda",
    header: "Queda",
    cell: ({ row }) => <Remaining budget={row.original.budget!} />,
    meta: { className: "text-right" },
  }),
  col.display({
    id: "estado",
    header: "Estado",
    cell: ({ row }) => <StatusBadge budget={row.original.budget!} />,
    meta: { className: "hidden lg:table-cell" },
  }),
  actionsColumn,
]

const incomeColumns: DataTableColumn<CategoryItem>[] = [
  nameColumn,
  col.display({
    id: "recibido",
    header: "Recibido este mes",
    cell: ({ row }) => {
      const r = row.original.received ?? 0
      return r > 0 ? (
        <span className="font-semibold text-income tabular-nums">
          +{formatPEN(r)}
        </span>
      ) : (
        <span className="text-muted-foreground tabular-nums">
          {formatPEN(0)}
        </span>
      )
    },
    meta: { className: "text-right" },
  }),
  actionsColumn,
]

const archivedColumns: DataTableColumn<CategoryItem>[] = [
  nameColumn,
  col.display({
    id: "tipo",
    header: "Tipo",
    cell: ({ row }) => (row.original.kind === "income" ? "Ingreso" : "Gasto"),
    meta: { className: "text-muted-foreground" },
  }),
  actionsColumn,
]

function CategoryTable({
  variant,
  items,
  month,
}: {
  variant: "expense" | "income" | "archived"
  items: CategoryItem[]
  month: string
}) {
  return (
    <DataTable
      columns={
        variant === "expense"
          ? expenseColumns
          : variant === "income"
            ? incomeColumns
            : archivedColumns
      }
      data={items}
      caption={
        variant === "expense"
          ? "Categorías de gasto y su presupuesto"
          : variant === "income"
            ? "Categorías de ingreso"
            : "Categorías archivadas"
      }
      getRowId={(c) => c.id}
      itemLabel={{ one: "categoría", other: "categorías" }}
      renderRow={(item, cells) => (
        <CategoryRow item={item} month={month}>
          {cells}
        </CategoryRow>
      )}
    />
  )
}

function CategoryRow({
  item,
  month,
  children,
}: {
  item: CategoryItem
  month: string
  children: React.ReactNode
}) {
  const [editing, setEditing] = React.useState(false)
  const [budgeting, setBudgeting] = React.useState(false)
  const [confirmArchive, setConfirmArchive] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [pending, run] = useRunAction()

  const b = item.budget

  const actions: RowAction[] = [
    {
      label: hasLimit(b) ? "Cambiar límite" : "Poner límite",
      icon: Target,
      onSelect: () => setBudgeting(true),
      hidden: !b,
    },
    {
      label: "Ver movimientos",
      icon: ArrowRight,
      href: movementsHref(item, month),
      hidden: item.archived,
    },
    {
      label: "Editar",
      icon: Pencil,
      onSelect: () => setEditing(true),
      hidden: item.archived,
    },
    {
      label: "Archivar",
      icon: Archive,
      onSelect: () => setConfirmArchive(true),
      disabled: pending,
      hidden: item.archived,
    },
    {
      label: "Restaurar",
      icon: ArchiveRestore,
      onSelect: () => run(() => setCategoryArchived(item.id, false)),
      disabled: pending,
      hidden: !item.archived,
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
      value={{ label: item.name, actions }}
      className={cn(item.archived && "opacity-70")}
    >
      {children}
      <CategoryDialog
        open={editing}
        onOpenChange={setEditing}
        category={item}
      />
      {b ? (
        <BudgetDialog
          open={budgeting}
          onOpenChange={setBudgeting}
          month={month}
          target={{
            categoryId: item.id,
            name: item.name,
            budget: b.budget,
            spent: b.spent,
          }}
        />
      ) : null}
      <ConfirmDialog
        open={confirmArchive}
        onOpenChange={setConfirmArchive}
        title={`¿Archivar “${item.name}”?`}
        description="Ya no aparecerá al registrar movimientos ni en tus presupuestos. Los movimientos que ya tiene se conservan y puedes restaurarla cuando quieras."
        confirmLabel="Archivar categoría"
        onConfirm={() => run(() => setCategoryArchived(item.id, true))}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`¿Eliminar “${item.name}”?`}
        description="Solo se puede eliminar una categoría que nunca usaste. Si tiene movimientos o recurrentes, archívala: deja de aparecer y tu historial se conserva."
        confirmLabel="Eliminar categoría"
        tone="danger"
        onConfirm={() => run(() => deleteCategory(item.id))}
      />
    </DataTableRow>
  )
}
