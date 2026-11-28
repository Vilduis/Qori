import { NextResponse } from "next/server"

import { getSessionUser } from "@/lib/auth/session"
import { buildMovementsWorkbook, type MovementRecord } from "@/lib/export/xlsx"
import { accountTypeLabel, kindLabel } from "@/lib/finance/labels"
import { todayLima } from "@/lib/finance/month"
import type {
  AccountType,
  TransactionKind,
} from "@/lib/supabase/database.types"
import { createClient } from "@/lib/supabase/server"

type Client = Awaited<ReturnType<typeof createClient>>
type TableName = "accounts" | "categories" | "transactions"

const PAGE = 1000

async function readAll(supabase: Client, table: TableName, order: string) {
  const rows: Record<string, unknown>[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order(order)
      .order("id")
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    rows.push(...(data as Record<string, unknown>[]))
    if (data.length < PAGE) return rows
  }
}

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json(
      { error: "Tu sesión terminó. Inicia sesión para exportar tus datos." },
      { status: 401 }
    )
  }

  const supabase = await createClient()

  try {
    const [accounts, categories, transactions] = await Promise.all([
      readAll(supabase, "accounts", "created_at"),
      readAll(supabase, "categories", "created_at"),
      readAll(supabase, "transactions", "occurred_on"),
    ])

    const accountBy = new Map(
      accounts.map((a) => [a.id as string, a as { name: string; type: string }])
    )
    const categoryName = new Map(
      categories.map((c) => [c.id as string, c.name as string])
    )

    const records: MovementRecord[] = transactions.map((t) => {
      const kind = t.kind as TransactionKind
      const amount = Number(t.amount)
      const account = accountBy.get(t.account_id as string)
      return {
        date: t.occurred_on as string,
        kind,
        kindLabel: kindLabel(kind),
        amount,
        signed: kind === "expense" ? -amount : kind === "income" ? amount : 0,
        account: account?.name ?? "",
        accountType: account
          ? accountTypeLabel(account.type as AccountType)
          : "",
        toAccount: t.transfer_account_id
          ? (accountBy.get(t.transfer_account_id as string)?.name ?? "")
          : "",
        category: t.category_id
          ? (categoryName.get(t.category_id as string) ?? "")
          : "",
        note: (t.note as string | null) ?? "",
      }
    })

    const body = await buildMovementsWorkbook(records)
    return new NextResponse(body, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="qori-movimientos-${todayLima()}.xlsx"`,
        "Cache-Control": "private, no-store",
      },
    })
  } catch (e) {
    console.error("[qori] exportar:", e instanceof Error ? e.message : e)
    return NextResponse.json(
      {
        error:
          "No pudimos preparar tu exportación. Inténtalo de nuevo en un momento.",
      },
      { status: 500 }
    )
  }
}
