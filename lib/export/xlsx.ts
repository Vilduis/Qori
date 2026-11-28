import "server-only"

import ExcelJS from "exceljs"

import type { TransactionKind } from "@/lib/supabase/database.types"

export type MovementRecord = {
  date: string
  kind: TransactionKind
  kindLabel: string
  amount: number
  signed: number
  account: string
  accountType: string
  toAccount: string
  category: string
  note: string
}

const MONEY = '"S/" #,##0.00;[Red]-"S/" #,##0.00'
const DATE = "dd/mm/yyyy"
const GOLD = "FFE9C46A"
const INK = "FF3D2A0A"

function toDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d))
}

function styleHeader(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: INK } }
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: GOLD } }
  row.alignment = { vertical: "middle" }
  row.height = 22
}

const monthFmt = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

export async function buildMovementsWorkbook(
  records: MovementRecord[]
): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = "Qori"
  wb.created = new Date()

  const ws = wb.addWorksheet("Movimientos", {
    views: [{ state: "frozen", ySplit: 1 }],
  })
  ws.columns = [
    { header: "Fecha", key: "date", width: 12, style: { numFmt: DATE } },
    { header: "Tipo", key: "kindLabel", width: 14 },
    { header: "Monto", key: "amount", width: 14, style: { numFmt: MONEY } },
    { header: "Con signo", key: "signed", width: 14, style: { numFmt: MONEY } },
    { header: "Cuenta", key: "account", width: 22 },
    { header: "Tipo de cuenta", key: "accountType", width: 18 },
    { header: "Cuenta destino", key: "toAccount", width: 22 },
    { header: "Categoría", key: "category", width: 20 },
    { header: "Nota", key: "note", width: 40 },
  ]
  for (const r of records) {
    ws.addRow({ ...r, date: toDate(r.date) })
  }
  styleHeader(ws.getRow(1))
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 9 } }

  const byMonth = new Map<string, { income: number; expense: number }>()
  for (const r of records) {
    if (r.kind === "transfer") continue
    const key = r.date.slice(0, 7)
    const m = byMonth.get(key) ?? { income: 0, expense: 0 }
    if (r.kind === "income") m.income += r.amount
    else m.expense += r.amount
    byMonth.set(key, m)
  }

  const summary = wb.addWorksheet("Resumen por mes", {
    views: [{ state: "frozen", ySplit: 1 }],
  })
  summary.columns = [
    { header: "Mes", key: "month", width: 20 },
    { header: "Ingresos", key: "income", width: 15, style: { numFmt: MONEY } },
    { header: "Gastos", key: "expense", width: 15, style: { numFmt: MONEY } },
    { header: "Ahorro", key: "savings", width: 15, style: { numFmt: MONEY } },
    { header: "% ahorrado", key: "rate", width: 12, style: { numFmt: "0%" } },
  ]
  for (const key of [...byMonth.keys()].sort().reverse()) {
    const { income, expense } = byMonth.get(key)!
    const label = monthFmt.format(toDate(`${key}-01`))
    summary.addRow({
      month: label[0]!.toUpperCase() + label.slice(1),
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
      savings: Math.round((income - expense) * 100) / 100,
      rate: income > 0 ? (income - expense) / income : null,
    })
  }
  styleHeader(summary.getRow(1))

  return (await wb.xlsx.writeBuffer()) as ArrayBuffer
}
