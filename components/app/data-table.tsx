"use client"

import * as React from "react"
import {
  createColumnHelper,
  createPaginatedRowModel,
  rowPaginationFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { RowActions, type RowAction } from "./row-actions"

type ColumnMeta = {
  className?: string
  headerClassName?: string
}

export const dataTableFeatures = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  columnMeta: {} as ColumnMeta,
})

type Features = typeof dataTableFeatures

export function createColumns<TData extends RowData>() {
  return createColumnHelper<Features, TData>()
}

export type DataTableColumn<TData extends RowData> = ColumnDef<
  Features,
  TData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

type RowContextValue = {
  label: string
  actions: RowAction[]
}

const RowContext = React.createContext<RowContextValue | null>(null)

export function DataTableRow({
  value,
  className,
  children,
}: {
  value: RowContextValue
  className?: string
  children: React.ReactNode
}) {
  return (
    <RowContext.Provider value={value}>
      <TableRow className={className}>{children}</TableRow>
    </RowContext.Provider>
  )
}

export function useDataTableRow() {
  const ctx = React.useContext(RowContext)
  if (!ctx) throw new Error("useDataTableRow fuera de DataTableRow")
  return ctx
}

export function RowActionsCell() {
  const { label, actions } = useDataTableRow()
  return <RowActions label={label} actions={actions} />
}

export function RowMain({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5 py-1 sm:max-w-md sm:gap-3",
        className
      )}
    >
      {children}
    </div>
  )
}

export const PAGE_SIZE = 15

export function DataTable<TData extends RowData>({
  columns,
  data,
  caption,
  getRowId,
  renderRow,
  pageSize = PAGE_SIZE,
  itemLabel = { one: "elemento", other: "elementos" },
  className,
}: {
  columns: DataTableColumn<TData>[]
  data: TData[]
  caption: string
  getRowId: (row: TData) => string
  renderRow: (row: TData, cells: React.ReactNode) => React.ReactNode
  pageSize?: number
  itemLabel?: { one: string; other: string }
  className?: string
}) {
  const table = useTable(
    {
      features: dataTableFeatures,
      columns,
      data,
      getRowId: (row) => getRowId(row),
      initialState: { pagination: { pageIndex: 0, pageSize } },
    },
    (state) => ({ pagination: state.pagination })
  )

  const { pageIndex } = table.state.pagination
  const total = data.length
  const pageCount = table.getPageCount()
  const from = total ? pageIndex * pageSize + 1 : 0
  const to = Math.min(total, (pageIndex + 1) * pageSize)

  React.useEffect(() => {
    if (pageIndex > 0 && pageIndex >= pageCount) table.setPageIndex(0)
  }, [pageIndex, pageCount, table])

  return (
    <div className={className}>
      <Table className="text-[0.9375rem] max-sm:[&_td]:px-1.5 [&_th]:text-[0.8125rem] [&_th]:text-muted-foreground max-sm:[&_th]:px-1.5">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => {
                const meta = header.column.columnDef.meta
                return (
                  <TableHead
                    key={header.id}
                    className={cn(meta?.className, meta?.headerClassName)}
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <React.Fragment key={row.id}>
              {renderRow(
                row.original,
                row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.className}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))
              )}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>

      {pageCount > 1 ? (
        <nav
          aria-label="Paginación"
          className="mt-4 flex items-center justify-between gap-3 border-t pt-4"
        >
          <p className="text-[0.8125rem] text-muted-foreground tabular-nums">
            {from}–{to} de {total}{" "}
            {total === 1 ? itemLabel.one : itemLabel.other}
          </p>
          <div className="flex items-center gap-2">
            <span className="hidden text-[0.8125rem] text-muted-foreground tabular-nums sm:inline">
              Página {pageIndex + 1} de {pageCount}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              className="rounded-lg"
              aria-label="Página anterior"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="size-4" strokeWidth={1.75} />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              className="rounded-lg"
              aria-label="Página siguiente"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight className="size-4" strokeWidth={1.75} />
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  )
}
